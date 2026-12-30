import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "..");

// 要在 Pencil 里运行，不能写成 TypeScript
const PENCIL_SCRIPTS = new Set([
  "design/foundations/export-tokens.js",
  "design/foundations/export-brand.js",
]);

test("脚本和配置都用 TypeScript，仓库里不留 JS 文件", () => {
  // 已提交的和新建还没提交的都算；哪些目录不用看，按 .gitignore 来
  const listed = execFileSync(
    "git",
    [
      "ls-files",
      "--cached",
      "--others",
      "--exclude-standard",
      "--",
      "*.js",
      "*.mjs",
      "*.cjs",
      "*.jsx",
    ],
    { cwd: root, encoding: "utf8" },
  );
  const files = listed
    .split("\n")
    .filter((file) => file !== "" && !PENCIL_SCRIPTS.has(file) && existsSync(resolve(root, file)));
  if (files.length > 0) {
    // 不用 assert：它会附带 diff 和错误对象的字段，把文件名淹没
    Error.stackTraceLimit = 1;
    const error = new Error(
      `这 ${files.length} 个文件要改成 TypeScript 或删掉：\n${files.map((file) => `  - ${file}`).join("\n")}`,
    );
    // 调用栈只留出错位置，写成相对路径；整个去掉的话，Node 会给错误信息套上方括号
    error.stack = error.stack
      ?.replace(/at .+ \((.+)\)$/, "at $1")
      .replace(`${pathToFileURL(root).href}/`, "");
    throw error;
  }
});
