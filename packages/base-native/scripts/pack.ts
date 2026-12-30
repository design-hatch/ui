import { execFileSync } from "node:child_process";
import { existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";
import ts from "typescript";

// 把当前目录的包编译成 JS 和类型声明，打成 .tgz。在包的目录里运行：
//   node ../base-native/scripts/pack.ts [放 .tgz 的目录]
// 用 tsc 编译：它只去掉类型、转换 JSX，类名和 "worklet" 标记原样留着。
// worklet 由应用自己的 Babel 插件编译，和 Reanimated 发布自己的代码是同一个做法：
// 提前编译的话，包里的结果和应用装的插件版本可能对不上。

const root = process.cwd();
const dist = join(root, "dist");
const output = resolve(process.argv[2] ?? join(root, "../../node_modules/.cache/ui-packages"));

type Exports = Record<string, unknown>;
const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
  name: string;
  exports: Record<string, string>;
  publishConfig: { exports: Exports };
};

const problems: string[] = [];

/** 仓库里指向源码，发布时指向 dist，两份要对得上 */
function checkExports() {
  const expected: Exports = Object.fromEntries(
    Object.entries(manifest.exports).map(([name, file]) => {
      const built = file.replace(/^\.\/src\//, "./dist/");
      const script = built.replace(/\.tsx?$/, "");
      return [
        name,
        script === built ? built : { types: `${script}.d.ts`, default: `${script}.js` },
      ];
    }),
  );
  if (!isDeepStrictEqual(expected, manifest.publishConfig.exports)) {
    problems.push(
      `publishConfig.exports 和 exports 对不上，应该是：\n${JSON.stringify(expected, null, 2)}`,
    );
  }
  for (const target of Object.values(expected).flatMap((entry) =>
    typeof entry === "string" ? [entry] : Object.values(entry as Record<string, string>),
  )) {
    if (!existsSync(join(root, target))) problems.push(`exports 里的文件没有生成：${target}`);
  }
}

/** 别的包的样式直接写进来，应用只要引入这一个文件；@source 按样式文件的位置算，不用改 */
function buildStyles() {
  const require = createRequire(join(root, "package.json"));
  for (const file of globSync("src/**/*.css", { cwd: root })) {
    const css = readFileSync(join(root, file), "utf8").replace(
      /^@import "(@ui\/[^"]+)";$/gm,
      (_, name: string) => readFileSync(require.resolve(name), "utf8").trim(),
    );
    const target = join(dist, relative("src", file));
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, css);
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

function checkOutput() {
  for (const file of globSync("src/**/*.{ts,tsx}", { cwd: root })) {
    const built = join(dist, relative("src", file).replace(/\.tsx?$/, ".js"));
    const kept = new Set(strings(built));
    const lost = strings(join(root, file)).filter((text) => !kept.has(text));
    if (lost.length > 0) problems.push(`${file} 编译后少了这些字符串：${lost.join(" | ")}`);
    const before = strings(join(root, file)).filter((text) => text === "worklet").length;
    const after = readFileSync(built, "utf8").match(WORKLET_LINE)?.length ?? 0;
    if (before !== after)
      problems.push(`${file} 的 "worklet" 标记原有 ${before} 处，剩 ${after} 处`);
  }
  for (const file of globSync("**/*.{js,d.ts}", { cwd: dist })) {
    // "@/" 在应用里指向应用自己的目录，不能留在包里
    if (/(?:from|import|import\()\s*["']@\//.test(readFileSync(join(dist, file), "utf8"))) {
      problems.push(`dist/${file} 里还有 "@/" 开头的引用，要改成相对路径`);
    }
  }
}

rmSync(dist, { recursive: true, force: true });
try {
  const tsc = createRequire(join(root, "package.json")).resolve("typescript/bin/tsc");
  execFileSync(process.execPath, [tsc, "-p", "tsconfig.build.json"], {
    cwd: root,
    stdio: "inherit",
  });
  buildStyles();
  checkExports();
  checkOutput();
  if (problems.length > 0) {
    console.error(`${manifest.name} 没有打包：\n${problems.map((text) => `- ${text}`).join("\n")}`);
    process.exitCode = 1;
  } else {
    mkdirSync(output, { recursive: true });
    // pnpm 会把 publishConfig 里的 exports 换上去，把 workspace: 换成版本号
    execFileSync("pnpm", ["pack", "--pack-destination", output], { cwd: root, stdio: "inherit" });
  }
} catch (error) {
  // tsc 和 pnpm 已经把原因打出来了，不再附带调用栈
  console.error(`${manifest.name} 没有打包：${(error as Error).message}`);
  process.exitCode = 1;
} finally {
  // 不留在仓库里：展示应用和类型检查都直接用 src/
  rmSync(dist, { recursive: true, force: true });
}
