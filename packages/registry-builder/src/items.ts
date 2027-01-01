// 仓库根目录、生成的主题，和检查用的源码形状。
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const root = resolve(import.meta.dirname, "../../..");

/** 组件库里的一个源码文件，检查都按它来查 */
export type LibraryItem = {
  /** 文件名，不带后缀 */
  name: string;
  /** 从仓库根目录写起的路径，用 / 分隔 */
  path: string;
  content: string;
};

/** 读 @ui/tokens 生成的主题：管理后台、网站、桌面端是 web，移动端是 native */
export function readTheme(name: "web" | "native"): string {
  return readFileSync(fileURLToPath(import.meta.resolve(`@ui/tokens/${name}.css`)), "utf8");
}
