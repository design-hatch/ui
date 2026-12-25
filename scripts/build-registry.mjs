// 生成 r/<端>/*.json，供 shadcn 命令把组件源码装进项目。组件之间的依赖从 import 里读，不用手写。
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const NAMESPACE = "@ui-mobile";
const PEERS = new Set(["react", "react-native", "nativewind", "react-native-svg"]);
/** 对外的组件；其余文件是它们共用的部件，会被自动带上 */
const TITLES = {
  button: "按钮 Button",
  "text-field": "文本框 TextField",
  list: "列表项 ListItem、列表分组 ListGroup、分割线 Divider",
  dialog: "对话框 Dialog",
  "page-state": "整页状态 PageState",
  spinner: "加载图标 Spinner",
  "status-icon": "状态图标 StatusIcon",
};

export function readImports(source) {
  const found = [...source.matchAll(/from "([^"]+)"/g)].map((m) => m[1]);
  const local = [];
  for (const id of new Set(found)) {
    const name = /^@\/components\/ui\/(.+)$/.exec(id)?.[1];
    if (name) local.push(name);
    else if (!PEERS.has(id)) throw new Error(`用了没有登记的依赖：${id}`);
  }
  return local.sort();
}

export function buildItems() {
  const dir = resolve(root, "registry/mobile");
  const { commit } = JSON.parse(readFileSync(resolve(root, "packages/tokens/source.json"), "utf8"));
  const items = readdirSync(dir)
    .filter((file) => /\.tsx?$/.test(file))
    .sort()
    .map((file) => {
      const name = file.replace(/\.tsx?$/, "");
      const content = readFileSync(resolve(dir, file), "utf8");
      return {
        $schema: "https://ui.shadcn.com/schema/registry-item.json",
        name,
        type: "registry:ui",
        ...(TITLES[name] && { title: TITLES[name] }),
        registryDependencies: readImports(content).map((dep) => `${NAMESPACE}/${dep}`),
        files: [{ path: `registry/mobile/${file}`, type: "registry:ui", content }],
        meta: { designCommit: commit },
      };
    });
  items.push({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: "theme",
    type: "registry:file",
    title: "主题变量",
    docs: '在全局 CSS 里，写在 Tailwind 和 NativeWind 主题之后：@import "./ui-theme.css";',
    files: [
      {
        path: "packages/tokens/dist/native.css",
        type: "registry:file",
        target: "src/ui-theme.css",
        content: readFileSync(resolve(root, "packages/tokens/dist/native.css"), "utf8"),
      },
    ],
    meta: { designCommit: commit },
  });
  return items;
}

if (import.meta.main) {
  const out = resolve(root, "r/mobile");
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const items = buildItems();
  for (const item of items)
    writeFileSync(resolve(out, `${item.name}.json`), JSON.stringify(item, null, 2) + "\n");
  console.log(`已生成 r/mobile：${items.map((item) => item.name).join("、")}`);
}
