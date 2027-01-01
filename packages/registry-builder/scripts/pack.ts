import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  globSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { parseArgs } from "node:util";
import ts from "typescript";
import { baseOf, packedProblems } from "../src/boundaries.ts";
import { root } from "../src/items.ts";
import { publishedExports } from "../src/libraries.ts";

// 把 packages/ 下发布的包编译成 JS 和类型声明，打成 .tgz。在仓库根目录运行：
//   pnpm pack:local [目录名…] [--out 放 .tgz 的目录]
// 不写目录名就全部打。要发布的包是带 tsconfig.build.json 的。
// 用 tsc 编译：它只去掉类型、转换 JSX，类名、"worklet" 和 "use client" 标记原样留着。
// worklet 由应用自己的 Babel 插件编译，和 Reanimated 发布自己的代码是同一个做法：
// 提前编译的话，包里的结果和应用装的插件版本可能对不上。
// 编译和打包都在系统临时目录里的副本上做，仓库里不出现 dist/，可以和检查同时跑。

type Manifest = {
  name: string;
  exports: Record<string, string>;
};

const packages = resolve(root, "packages");
const readManifest = (dir: string): Manifest =>
  JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));

const publishable = readdirSync(packages)
  .sort()
  .filter((name) => existsSync(join(packages, name, "tsconfig.build.json")));

const { values, positionals } = parseArgs({
  options: { out: { type: "string" } },
  allowPositionals: true,
});
const output = resolve(values.out ?? join(root, "node_modules/.cache/ui-packages"));

const unknown = positionals.filter((name) => !publishable.includes(name));
if (unknown.length > 0) {
  console.error(`没有这个包：${unknown.join("、")}。能打的是：${publishable.join("、")}`);
  process.exit(1);
}

/** 仓库里的 exports 指向源码，这里把副本里的换成指向 dist，返回没生成的文件 */
function publishExports(dir: string, manifest: Manifest): string[] {
  const exports = publishedExports(manifest.exports);
  writeFileSync(
    join(dir, "package.json"),
    JSON.stringify({ ...manifest, exports }, null, 2) + "\n",
  );
  return Object.values(exports)
    .flatMap((entry) => (typeof entry === "string" ? [entry] : Object.values(entry)))
    .filter((target) => !existsSync(join(dir, target)))
    .map((target) => `exports 里的文件没有生成：${target}`);
}

/** 别的包的样式直接写进来，应用只要引入这一个文件；@source 按样式文件的位置算，不用改 */
function buildStyles(dir: string) {
  const require = createRequire(join(dir, "package.json"));
  for (const file of globSync("src/**/*.css", { cwd: dir })) {
    const css = readFileSync(join(dir, file), "utf8").replace(
      /^@import "(@ui\/[^"]+)";$/gm,
      (_, name: string) => readFileSync(require.resolve(name), "utf8").trim(),
    );
    const target = join(dir, "dist", relative("src", file));
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, css);
  }
}

/** 编译时只把代码里的 .ts 换成 .js，类型声明里的照原样留着，应用装上会找不到，这里一起换掉 */
function fixDeclarations(dir: string) {
  for (const file of globSync("dist/**/*.d.ts", { cwd: dir })) {
    const path = join(dir, file);
    writeFileSync(
      path,
      readFileSync(path, "utf8").replace(/((?:from |import\()"\.[^"]+)\.tsx?"/g, '$1.js"'),
    );
  }
}

/** 文件里所有的字符串，不算类型和引用地址。类名都在里面 */
function strings(file: string): string[] {
  const found: string[] = [];
  const visit = (node: ts.Node) => {
    if (
      ts.isTypeNode(node) ||
      ts.isTypeAliasDeclaration(node) ||
      ts.isImportDeclaration(node) ||
      ts.isExportDeclaration(node)
    ) {
      return;
    }
    if (
      ts.isStringLiteralLike(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node)
    ) {
      found.push(node.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true));
  return found;
}

/** Expo 只认单独占一行的 "worklet"，认不出来就不编译，正式版运行时才会崩 */
const WORKLET_LINE = /^[\t ]*["']worklet["']/gm;

/** 写在最前面的 "use client"，前面只能有注释 */
const CLIENT = /^(?:\s|\/\/.*|\/\*[\s\S]*?\*\/)*"use client";/;

function checkOutput(dir: string, sources: readonly string[]): string[] {
  const problems: string[] = [];
  for (const file of sources) {
    const built = join(dir, "dist", relative("src", file).replace(/\.tsx?$/, ".js"));
    const original = strings(join(dir, file));
    const kept = new Set(strings(built));
    const lost = original.filter((text) => !kept.has(text));
    if (lost.length > 0) problems.push(`${file} 编译后少了这些字符串：${lost.join(" | ")}`);
    const before = original.filter((text) => text === "worklet").length;
    const after = readFileSync(built, "utf8").match(WORKLET_LINE)?.length ?? 0;
    if (before !== after)
      problems.push(`${file} 的 "worklet" 标记原有 ${before} 处，剩 ${after} 处`);
    // 不在最前面，Next.js 就当它是服务端组件，用到状态时报错
    if (
      CLIENT.test(readFileSync(join(dir, file), "utf8")) &&
      !CLIENT.test(readFileSync(built, "utf8"))
    )
      problems.push(`${file} 的 "use client" 编译后不在最前面`);
  }
  return problems;
}

/** 目录里能读成文字的文件，键是相对目录的路径 */
function textFiles(dir: string, pattern: string): Map<string, string> {
  return new Map(
    globSync(pattern, { cwd: dir }).map((file) => [file, readFileSync(join(dir, file), "utf8")]),
  );
}

/** 在临时目录里摆出和仓库一样的两层，只放编译和打包用得到的 */
function stage(work: string, name: string): string {
  // pnpm 按 pnpm-workspace.yaml 找到仓库根目录，把那里的 LICENSE 带进包里
  for (const file of ["package.json", "pnpm-workspace.yaml", "tsconfig.base.json", "LICENSE"])
    cpSync(join(root, file), join(work, file));
  const source = join(packages, name);
  const dir = join(work, "packages", name);
  cpSync(source, dir, {
    recursive: true,
    filter: (path) => !["node_modules", "dist"].includes(basename(path)),
  });
  // 依赖装在根目录还是包里由 pnpm 决定，两处有哪个链哪个。编译器按这里找类型，pnpm 按这里换 workspace: 的版本号
  for (const [from, to] of [
    [root, work],
    [source, dir],
  ] as const)
    if (existsSync(join(from, "node_modules")))
      symlinkSync(join(from, "node_modules"), join(to, "node_modules"), "dir");
  return dir;
}

function pack(name: string, work: string) {
  const dir = stage(work, name);
  const manifest = readManifest(dir);
  const fail = (problems: string[]) => {
    console.error(`${manifest.name} 没有打包：\n${problems.map((text) => `- ${text}`).join("\n")}`);
    process.exitCode = 1;
  };

  // 还没有组件的包没有源码可编译，tsc 找不到文件会报错
  const sources = globSync("src/**/*.{ts,tsx}", { cwd: dir });
  if (sources.length > 0) {
    const tsc = createRequire(join(dir, "package.json")).resolve("typescript/bin/tsc");
    execFileSync(process.execPath, [tsc, "-p", "tsconfig.build.json"], {
      cwd: dir,
      stdio: "inherit",
    });
  }
  fixDeclarations(dir);
  buildStyles(dir);
  const problems = [...publishExports(dir, manifest), ...checkOutput(dir, sources)];
  if (problems.length > 0) return fail(problems);

  const packed = join(work, "packed");
  mkdirSync(packed);
  // pnpm 会把 workspace: 换成版本号
  execFileSync("pnpm", ["pack", "--pack-destination", packed], { cwd: dir, stdio: "inherit" });
  const [tarball = ""] = readdirSync(packed);

  // 解开来查：查的是应用真正装到的东西
  execFileSync("tar", ["-xzf", join(packed, tarball), "-C", packed]);
  const inside = join(packed, "package");
  const base = baseOf(manifest.name);
  const found = packedProblems({
    name: manifest.name,
    manifest: readManifest(inside),
    files: textFiles(inside, "**/*.{js,ts,css}"),
    paths: globSync("**/*", { cwd: inside }),
    base: base && { name: base.name, files: textFiles(join(root, base.dir), "src/**/*.{ts,tsx}") },
  });
  if (found.length > 0) return fail(found);

  mkdirSync(output, { recursive: true });
  cpSync(join(packed, tarball), join(output, tarball));
  console.log(`${manifest.name} → ${join(output, tarball)}`);
}

for (const name of positionals.length > 0 ? positionals : publishable) {
  const work = mkdtempSync(join(tmpdir(), "ui-pack-"));
  try {
    pack(name, work);
  } catch (error) {
    // tsc 和 pnpm 已经把原因打出来了，不再附带调用栈。一个打不出来，别的照常打
    console.error(`packages/${name} 没有打包：${(error as Error).message}`);
    process.exitCode = 1;
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
