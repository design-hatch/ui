import assert from "node:assert/strict";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { type ComponentType, createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer, type ViteDevServer } from "vite";

let vite: ViteDevServer;
before(async () => {
  vite = await createServer({
    root: join(import.meta.dirname, ".."),
    // 不和开着的展示应用、别的测试共用缓存，免得互相清掉
    cacheDir: "node_modules/.vite-edge-cases",
    logLevel: "error",
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true },
  });
});
after(() => vite.close());

async function render(file: string, name: string, props: object) {
  const exports = await vite.ssrLoadModule(`@ui/web/${file}`);
  return renderToString(createElement(exports[name] as ComponentType<object>, props));
}

/** 去掉标签和 React 夹在文字中间的注释，只留看得到的字 */
const words = (html: string) => html.replace(/<!--.*?-->|<[^>]+>/g, "");

const pagination = (page: number, pageCount: number) =>
  render("pagination", "Pagination", { page, pageCount, href: (to: number) => `?page=${to}` });

test("分页：页码超出范围或不是数字时，算最近的一页，不会链到不存在的页", async () => {
  for (const [page, now] of [
    [20, 12],
    [0, 1],
    [-3, 1],
    [Number.NaN, 1],
    [2.6, 2],
    [Number.POSITIVE_INFINITY, 12],
  ] as const) {
    const html = await pagination(page, 12);
    assert.ok(
      html.includes(`第 ${now} 页，共 12 页`.replaceAll(/\d+/g, "<!-- -->$&<!-- -->")),
      html,
    );
    const current = /<a[^>]*aria-current="page"[^>]*>/.exec(html)?.[0] ?? "";
    assert.ok(current.includes(`href="?page=${now}"`), `${page}：${current}`);
    for (const [, to] of html.matchAll(/href="\?page=([^"]*)"/g))
      assert.ok(Number(to) >= 1 && Number(to) <= 12, `${page} 链到了第 ${to} 页`);
  }
});

test("分页：总页数不是整数时往上取，不到两页或不是数字时不显示", async () => {
  assert.ok(words(await pagination(2, 4.2)).includes("共 5 页"));
  for (const count of [0, 1, -1, Number.NaN]) assert.equal(await pagination(1, count), "");
});

const block = (code: unknown) => render("code-block", "CodeBlock", { code, filename: "终端" });
const single = (code: unknown) => render("code-block", "CodeBlock", { code, variant: "single" });

test("代码块：末尾的换行去掉，Windows 的换行统一，中间的空行留着", async () => {
  for (const code of [
    "a\n\nb",
    "a\n\nb\n",
    "a\r\n\r\nb\r\n",
    "a\n\nb\n  \n",
    [["a"], [""], [{ kind: "string", text: "b" }], []],
    [["a\r"], ["\r"], ["b\r"], ["\r"]],
  ]) {
    assert.equal(words(await block(code)), "终端复制1\n2\n3\na\n\nb", JSON.stringify(code));
  }
});

test("代码块：单行的样子传了几行就显示几行，和复制的一样", async () => {
  assert.equal(words(await single("npm install\n")), "$\nnpm install复制");
  assert.equal(words(await single("a\nb")), "$\n\na\nb复制");
});

test("标签页：选中的不在了，回到第一个没禁用的", async () => {
  const items = ["a", "b", "c"].map((value) => ({
    value,
    label: value,
    content: `内容${value}`,
    disabled: value === "a",
  }));
  const shown = async (props: object) => {
    const html = await render("tabs", "Tabs", { label: "测试", items, ...props });
    const panels = [...html.matchAll(/<div[^>]*role="tabpanel"[^>]*>.*?内容(\w)/g)];
    return panels.filter(([panel]) => !/^<div[^>]*\shidden/.test(panel)).map(([, value]) => value);
  };
  assert.deepEqual(await shown({}), ["b"]);
  assert.deepEqual(await shown({ defaultValue: "c" }), ["c"]);
  assert.deepEqual(await shown({ defaultValue: "没有的" }), ["b"]);
  assert.deepEqual(await shown({ value: "没有的" }), ["b"]);
});

test("分段控件：选中的不在了，回到第一个没禁用的", async () => {
  const options = [
    { value: "a", label: "甲", disabled: true },
    { value: "b", label: "乙" },
    { value: "c", label: "丙" },
  ];
  const checked = async (props: object) => {
    const html = await render("segmented-control", "SegmentedControl", {
      label: "测试",
      options,
      ...props,
    });
    return [...html.matchAll(/<button[^>]*aria-checked="true"[^>]*>(.*?)<\/button>/g)].map(
      ([, text = ""]) => words(text),
    );
  };
  assert.deepEqual(await checked({}), ["乙"]);
  assert.deepEqual(await checked({ defaultValue: "c" }), ["丙"]);
  assert.deepEqual(await checked({ value: "没有的" }), ["乙"]);
});

test("输入框禁用时，前后的按钮在服务端输出的 HTML 里就是禁用的；只读的不往里传", async () => {
  const button = createElement("button", null, "复制");
  const locked = (html: string) => html.match(/<fieldset [^>]*disabled=""[^>]*>/g)?.length ?? 0;
  const text = (props: object) =>
    render("text-field", "TextField", {
      label: "网址",
      leading: button,
      trailing: button,
      ...props,
    });
  assert.equal(locked(await text({ disabled: true })), 2);
  assert.equal(locked(await text({ readOnly: true })), 0);
  const search = (props: object) =>
    render("search-field", "SearchField", { placeholder: "搜索", trailing: button, ...props });
  assert.equal(locked(await search({ disabled: true })), 1);
  assert.equal(locked(await search({ readOnly: true })), 0);
  const field = (props: object) =>
    render("field", "Field", { label: "网址", children: button, ...props });
  assert.equal(locked(await field({ disabled: true })), 1);
  assert.equal(locked(await field({})), 0);
});
