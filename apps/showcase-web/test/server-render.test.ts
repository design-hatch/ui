import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, test } from "node:test";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterContextProvider,
} from "@tanstack/react-router";
import { type ComponentType, createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer, type ViteDevServer } from "vite";

const root = join(import.meta.dirname, "..");
const ui = join(root, "../../packages/web/src");

let vite: ViteDevServer;
before(async () => {
  vite = await createServer({
    root,
    // 不和开着的展示应用、别的测试共用缓存，免得互相清掉
    cacheDir: "node_modules/.vite-server-render",
    logLevel: "error",
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true },
  });
});
after(() => vite.close());

/** 在没有浏览器的环境里渲染，和 Next.js 在服务端输出页面时一样 */
async function render(
  path: string,
  pick: (exports: Record<string, unknown>) => unknown,
  props: object = {},
) {
  const component = pick(await vite.ssrLoadModule(path));
  return renderToString(createElement(component as ComponentType, props));
}

/** 一个目录和它下面各层的 .tsx，写相对它的路径 */
const sources = (folder: string) =>
  readdirSync(folder, { recursive: true, encoding: "utf8" }).filter((file) => /\.tsx?$/.test(file));

test("每个组件、每个成品的示例、每个矩阵都能在服务端渲染", async () => {
  for (const folder of ["src/demos", "src/combos/products", "src/combos/matrices"]) {
    const demos = sources(join(root, folder));
    assert.notDeepEqual(demos, []);
    for (const file of demos) {
      const html = await render(`/${folder}/${file}`, (exports) => Object.values(exports)[0]);
      assert.notEqual(html, "", file);
    }
  }
});

test("放在最外层的轻提示在服务端什么都不输出，也不报错", async () => {
  const html = await render("@ui/web/toast", (exports) => exports.Toaster);
  assert.equal(html, "");
  const { toast } = (await vite.ssrLoadModule("@ui/web/toast")) as {
    toast: { loading: (title: string) => { success: (title: string) => void } };
  };
  assert.doesNotThrow(() => toast.loading("正在上传").success("上传完成"));
});

test("手机上有对话框时，轻提示认得出来，换到顶部不挡按钮", () => {
  const source = (file: string) => readFileSync(join(ui, file), "utf8");
  assert.match(source("feedback/dialog.tsx"), /\bdata-dialog=/);
  assert.match(source("feedback/toast.tsx"), /body:has\(\[data-dialog\]\[data-open\]\)/);
});

test("横幅的说明里能放列表", async () => {
  const { Banner } = await vite.ssrLoadModule("@ui/web/banner");
  const list = createElement("ul", null, createElement("li", null, "手机号"));
  const html = renderToString(createElement(Banner, { title: "有 1 处要改", message: list }));
  assert.match(html, /<div[^>]*><ul>/);
});

test("首页在服务端输出的 HTML 里有菜单的链接、收起的答案和正文", async () => {
  const html = await render("/src/layouts/home.tsx", (exports) => exports.Home);
  for (const text of ["文档协作", "远程办公", "新功能：自动整理会议记录"])
    assert.ok(html.includes(text), `大菜单里没有“${text}”`);
  for (const text of ["不需要绑定付款方式", "每天自动备份", "人数更多时联系我们"])
    assert.ok(html.includes(text), `常见问题里没有“${text}”`);
  // 手机和桌面的内容都在，靠样式决定显示哪个，不靠脚本判断宽度
  for (const text of ["年付立减 20%", "按年付费立减 20%", "打开菜单"])
    assert.ok(html.includes(text), `没有“${text}”`);
});

test("每一屏都能在服务端渲染，只有一个大标题，id 不重复", async () => {
  const { SCREENS } = (await vite.ssrLoadModule("/src/layouts/catalog.ts")) as {
    SCREENS: Record<string, ComponentType>;
  };
  // 文章列表和搜索把筛选写在网址里，要有路由才读得到
  const router = createRouter({ routeTree: createRootRoute(), history: createMemoryHistory() });
  for (const [name, Screen] of Object.entries(SCREENS)) {
    const html = renderToString(
      createElement(RouterContextProvider, { router, children: createElement(Screen) }),
    );
    assert.equal(html.match(/<h1[ >]/g)?.length, 1, `${name} 的 h1 不是正好一个`);
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]);
    const repeated = ids.filter((id, index) => ids.indexOf(id) !== index);
    assert.deepEqual(repeated, [], `${name} 有重复的 id`);
  }
});

const select = (props: object) =>
  render("@ui/web/select-field", (exports) => exports.SelectField, {
    label: "团队人数",
    name: "size",
    ...props,
  });

test("下拉选择选的不在选项里时当作没有选，不会交上去", async () => {
  const options = [{ value: "s", label: "1 到 9 人" }];
  const submitted = (html: string) =>
    /<input[^>]*name="size"[^>]*>/.exec(html)?.[0].match(/ value="([^"]*)"/)?.[1];
  assert.equal(submitted(await select({ options, defaultValue: "s" })), "s");
  assert.equal(submitted(await select({ options, defaultValue: "gone" })), "");
});

test("下拉选择有值为空的选项时，占位那一项的值和它不重复", async () => {
  const options = [
    { value: "", label: "全部" },
    { value: "s", label: "1 到 9 人" },
  ];
  const html = await select({ options, defaultValue: "" });
  const values = [...html.matchAll(/<option[^>]* value="([^"]*)"/g)].map((match) => match[1]);
  assert.equal(values.length, 3);
  assert.equal(new Set(values).size, 3);
  assert.match(html, /<option[^>]* selected=""[^>]*>全部/);
});

test("输入框的说明里能放列表，外面不是 <p>", async () => {
  const description = createElement("ul", null, createElement("li", null, "至少 8 位"));
  const text = (exports: Record<string, unknown>) => exports.TextField;
  const subscribe = (exports: Record<string, unknown>) => exports.SubscribeField;
  for (const html of [
    await render("@ui/web/text-field", text, { label: "密码", description }),
    await render("/src/components/subscribe-field.tsx", subscribe, { description }),
    await render("/src/components/subscribe-field.tsx", subscribe, {
      description,
      success: "好了",
    }),
  ]) {
    assert.ok(html.includes("至少 8 位"));
    assert.doesNotMatch(html, /<p[ >]/);
  }
});

test("输入框出错时只有红色描边，不会被悬停、只读的灰色描边盖掉", async () => {
  const { fieldBox } = (await vite.ssrLoadModule(join(ui, "parts/field-box.ts"))) as {
    fieldBox: (look: object) => string;
  };
  for (const readOnly of [false, true]) {
    const ring = /--ui-field-(hover|readonly)-ring/;
    assert.match(fieldBox({ readOnly }), ring);
    const box = fieldBox({ readOnly, error: true });
    assert.match(box, /inset-ring-ui-error-text/);
    assert.doesNotMatch(box, ring, `只读：${readOnly}`);
  }
});

test("订阅成功以前，读屏要念的结果区域已经在页面里，是空的", async () => {
  const html = await render(
    "/src/components/subscribe-field.tsx",
    (exports) => exports.SubscribeField,
  );
  assert.match(html, /<div role="status"[^>]*><\/div>/);
});

test('组件、成品和页面用到状态、context 和 Base UI 的部件时写了 "use client"', () => {
  const files = [ui, join(root, "src/components"), join(root, "src/layouts")].flatMap((folder) =>
    sources(folder)
      // 登记每一屏的文件由展示应用自己引用，不会整个放到服务端
      .filter((file) => !file.startsWith("screens/"))
      .map((file) => join(folder, file)),
  );
  assert.ok(files.length > 100);
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    const client = source.startsWith('"use client";');
    // Base UI 的按钮是单个组件，服务端能直接用。其余的写成 Menu.Root 这样，服务端取不到里面的部件
    const parts = /from "@base-ui\/react\/(?!button")/.test(source);
    const hooks = /\buse(?:[A-Z]\w*)?\(|\bcreateContext\b/.test(
      source.replace(/\/\*[\s\S]*?\*\//g, ""),
    );
    assert.ok(client || !(parts || hooks), `${file} 要在第一行写 "use client"`);
  }
});
