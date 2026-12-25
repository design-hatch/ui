// 从 workspace 仓库取最新的 tokens.json，并记下对应的设计提交。
// 用法：pnpm sync:tokens [workspace 仓库的路径]，默认是同级的 ../workspace
import { execFileSync } from "node:child_process";
import { copyFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../..");
const design = resolve(import.meta.dirname, "../design");
const workspace = resolve(root, process.argv[2] ?? "../workspace");
const git = (...args: string[]) =>
  execFileSync("git", ["-C", workspace, ...args], { encoding: "utf8" }).trim();

const file = "foundations/tokens.json";
const uncommitted = git("status", "--porcelain", "--", file) !== "";
copyFileSync(resolve(workspace, file), resolve(design, "tokens.json"));
writeFileSync(
  resolve(design, "source.json"),
  JSON.stringify(
    { repository: "design-hatch/workspace", file, commit: git("rev-parse", "HEAD"), uncommitted },
    null,
    2,
  ) + "\n",
);
console.log(`已同步 tokens.json${uncommitted ? "（注意：设计仓库里这个文件还没提交）" : ""}`);
