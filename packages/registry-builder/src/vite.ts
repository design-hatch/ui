// 给展示应用的 Vite 用。组件源码里写的是装进项目以后的路径，不带分类，这里按名字找到源码在哪个目录。
import { resolve } from "node:path";
import { root } from "./items.ts";
import { listSources } from "./sources.ts";

/** platform 是 registry/ 下的目录名 */
export const uiPaths = (platform: string) => ({
  name: "ui-paths",
  enforce: "pre" as const,
  resolveId(id: string) {
    const key = /^@\/components\/ui\/(.+)$/.exec(id)?.[1];
    // 每次都重新找，开着展示应用时新增的组件也能认出来
    return key && listSources(resolve(root, "registry", platform, "ui")).get(key)?.path;
  },
});
