import assert from "node:assert/strict";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { type ComponentType, createElement, Fragment, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { createServer, type ViteDevServer } from "vite";

let vite: ViteDevServer;
before(async () => {
  vite = await createServer({
    root: join(import.meta.dirname, ".."),
    // 不和开着的展示应用、别的测试共用缓存，免得互相清掉
    cacheDir: "node_modules/.vite-display-edge-cases",
    logLevel: "error",
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true },
  });
});
after(() => vite.close());

/** 组件库的写文件名，展示应用里拼好的成品写 components/ 加文件名 */
async function render(file: string, name: string, props: object, ...children: ReactNode[]) {
  const own = file.startsWith("components/");
  const exports = await vite.ssrLoadModule(own ? `/src/${file}.tsx` : `@ui/web/${file}`);
  return renderToString(
    createElement(exports[name] as ComponentType<object>, props, ...children),
  ).replaceAll("<!-- -->", "");
}

/** 去掉标签，只留看得到的字 */
const words = (html: string) => html.replace(/<[^>]+>/g, "");
const count = (html: string, part: RegExp) => html.match(part)?.length ?? 0;

test("筛选标签：传 href 是链接，不传是按钮，选中的都念得出来", async () => {
  const chip = (props: object) => render("chip", "Chip", props, "案例");
  const link = await chip({ href: "/cases", selected: true });
  assert.match(link, /^<a[^>]*aria-current="page"/);
  assert.doesNotMatch(link, /aria-pressed/);
  assert.doesNotMatch(await chip({ href: "/cases" }), /aria-current/);
  assert.match(await chip({ selected: true }), /^<button[^>]*aria-pressed="true"/);
  assert.match(await chip({ defaultSelected: true }), /aria-pressed="true"/);
  assert.match(await chip({}), /aria-pressed="false"/);
  // 外面说没选中时，不看 defaultSelected
  assert.match(await chip({ selected: false, defaultSelected: true }), /aria-pressed="false"/);
});

test("筛选标签：数量是 0 也显示，没写就不留位置", async () => {
  for (const [value, text] of [
    [0, "案例0"],
    ["1,280", "案例1,280"],
    [undefined, "案例"],
  ] as const)
    assert.equal(words(await render("chip", "Chip", { badge: value }, "案例")), text);
});

/** 里面放一个标题 */
const panel = async (props: object, title: object = {}) => {
  const { CardTitle } = (await vite.ssrLoadModule("@ui/web/card")) as {
    CardTitle: ComponentType<object>;
  };
  return render("card", "Card", props, createElement(CardTitle, title, "标题"));
};

test("卡片：整张能点时只有标题是链接，铺满整张，盖在头像上面又不盖到卡片外面", async () => {
  const html = await panel({
    href: "/a",
    footer: createElement("span", null, "署名"),
    actions: createElement("button", null, "收藏"),
  });
  assert.equal(count(html, /<a /g), 1);
  assert.match(html, /<h3[^>]*><a [^>]*>标题<\/a><\/h3>/);
  assert.match(html, /<a [^>]*class="[^"]*\bafter:inset-0\b[^"]*\bafter:z-1\b/);
  assert.match(html, /^<div class="[^"]*\bisolate\b/);
  assert.match(await panel({ href: "https://a.com", external: true }), /target="_blank"/);
});

test("卡片：点一下选中的念得出来选没选中，链接和不能点的不念", async () => {
  const onClick = () => undefined;
  assert.match(await panel({ onClick, selected: true }), /<button[^>]*aria-pressed="true"/);
  assert.match(await panel({ onClick, selected: false }), /<button[^>]*aria-pressed="false"/);
  assert.doesNotMatch(await panel({ onClick }), /aria-pressed/);
  assert.doesNotMatch(await panel({ href: "/a", selected: true }), /aria-pressed/);
  const plain = await panel({ selected: true }, { level: 2 });
  assert.match(plain, /<h2[^>]*>标题<\/h2>/);
  assert.doesNotMatch(plain, /group\/card|<a |<button/);
});

const card = (props: object) =>
  render("components/content-card", "ContentCard", { title: "标题", href: "/a", ...props });

test("内容卡片：只有一个链接，没写的部分不留空行", async () => {
  const image = createElement("img", { src: "/a.jpg", alt: "" });
  const full = await card({
    image,
    tag: "分类",
    author: "林晓",
    meta: "12月18日",
    description: createElement("p", null, "摘要"),
  });
  assert.equal(count(full, /<a /g), 1);
  // 说明里能放段落，外面不能是 <p>
  assert.doesNotMatch(full, /<p[^>]*><p/);
  const bare = await card({ variant: "text", description: false, meta: null });
  assert.equal(words(bare), "标题");
  assert.doesNotMatch(bare, /mt-auto|line-clamp-2 text-ui-md/);
});

test("内容卡片：链接盖在头像、图片和摘要上面，又不盖到卡片外面", async () => {
  const html = await card({
    variant: "text",
    author: "林晓",
    description: createElement("span", { style: { position: "relative" } }, "带定位的字"),
  });
  assert.match(html, /^<article class="[^"]*\bisolate\b/);
  assert.match(html, /<a class="[^"]*\bafter:z-1\b/);
});

const table = (columns: string[], rows: ReactNode[][]) =>
  render("table", "Table", { label: "用量", columns: columns.map((title) => ({ title })), rows });

test("表格：没有行或没有列时不显示", async () => {
  assert.equal(await table(["套餐"], []), "");
  assert.equal(await table([], [["免费版"]]), "");
});

test("表格：空的格子写“—”，0 照样显示，多出来的格子不显示", async () => {
  const html = await table(
    ["套餐", "成员", "空间"],
    [
      ["免费版", 0, ""],
      ["团队版", null],
      ["企业版", false, "不限", "多出来的"],
    ],
  );
  const cells = [...html.matchAll(/<td[^>]*><span[^>]*>.*?<\/span><div[^>]*>(.*?)<\/div>/g)];
  assert.deepEqual(
    cells.map(([, value]) => value),
    ["0", "—", "—", "—", "—", "不限"],
  );
  assert.equal(count(html, /role="rowheader"/g), 3);
  assert.equal(count(html, /role="columnheader"/g), 3);
});

test("时间线：没有内容时不显示，没写左边一列就不留位置", async () => {
  assert.equal(await render("timeline", "Timeline", {}, null, false), "");
  const item = (props: object) =>
    render("timeline", "TimelineItem", props, createElement("p", null, "说明"));
  const full = await item({ id: "b", variant: "solid", aside: "12月" });
  assert.match(full, /^<li id="b"/);
  assert.equal(count(full, /bg-ui-border-selected/g), 1);
  // 内容里能放段落，外面不能是 <p>
  assert.doesNotMatch(full, /<p[^>]*><p/);
  assert.match(full, /7rem/);
  const bare = await item({});
  assert.equal(count(bare, /bg-ui-border-selected/g), 0);
  assert.doesNotMatch(bare, /7rem|row-span-2/);
});

test("头像组：读屏念露出来的几个人和总数，片段里的也算", async () => {
  const { Avatar } = (await vite.ssrLoadModule("@ui/web/avatar")) as {
    Avatar: ComponentType<{ name: string }>;
  };
  const people = ["陆远", "林晓", "许然", "周宁"].map((name) =>
    createElement(Avatar, { key: name, name }),
  );
  const group = (props: object, ...children: ReactNode[]) =>
    render("avatar-group", "AvatarGroup", props, ...children);
  assert.match(await group({}, people.slice(0, 2)), /role="img" aria-label="陆远、林晓"/);
  const more = await group({}, createElement(Fragment, null, people));
  assert.match(more, /aria-label="陆远、林晓、许然等 4 人"/);
  assert.ok(words(more).endsWith("+1"));
  assert.match(await group({ max: 1, total: 128 }, people), /aria-label="陆远等 128 人"/);
});

test("头像：没有旁边的姓名时才念，角标要念的写在整句里", async () => {
  const avatar = (props: object) => render("avatar", "Avatar", { name: "陆远", ...props });
  assert.match(await avatar({}), /^<span aria-hidden="true"/);
  assert.match(await avatar({ labelled: true }), /role="img" aria-label="陆远"/);
  assert.match(await avatar({ labelled: "陆远，在线" }), /aria-label="陆远，在线"/);
});

test("图片：服务端先不说失败，也不盖住图片；没有图注时不念成插图", async () => {
  const image = createElement("img", { src: "/a.jpg", alt: "书桌" });
  const html = await render("image", "Image", {}, image);
  assert.doesNotMatch(html, /没有加载出来|opacity-0|<figcaption/);
  assert.match(html, /alt="书桌"/);
  // 图注增减时外层的标签不能变，不然里面的图片会整个重来
  assert.match(html, /<figure role="presentation"/);
  const captioned = await render("image", "Image", { caption: "图注" }, image);
  assert.match(captioned, /<figure class/);
  assert.match(captioned, /<figcaption/);
  assert.doesNotMatch(await render("image", "Image", {}, null), /<img/);
});

test("图片：放行内的 svg 时颜色不变透明", async () => {
  const svg = createElement("svg", { stroke: "currentColor" });
  // 只把 <img> 的替代文字藏起来
  assert.doesNotMatch(await render("image", "Image", {}, svg), /[" ]text-transparent/);
});

const video = (props: object) =>
  render("video", "Video", { src: "/a.mp4", title: "介绍", captions: [], ...props });

test("视频：没点之前不放 <video>，不会先下载", async () => {
  const html = await video({ captions: [{ src: "/a.vtt", lang: "zh-CN", label: "中文" }] });
  assert.doesNotMatch(html, /<video|<track|a\.mp4|a\.vtt/);
});

test("视频：时长进位对，不是正数时不显示", async () => {
  for (const [duration, clock, spoken] of [
    [108, "1:48", "1 分 48 秒"],
    [59.6, "1:00", "1 分"],
    [5, "0:05", "5 秒"],
    [3723, "1:02:03", "1 小时 2 分 3 秒"],
  ] as const) {
    const html = await video({ duration });
    assert.equal(words(html), clock);
    assert.ok(html.includes(`aria-label="播放视频：介绍，时长 ${spoken}"`), html);
  }
  for (const duration of [0, -5, 0.2, Number.NaN, Number.POSITIVE_INFINITY, undefined]) {
    const html = await video({ duration });
    assert.equal(words(html), "", String(duration));
    assert.ok(html.includes('aria-label="播放视频：介绍"'), html);
  }
});

const carousel = (props: object, ...slides: ReactNode[]) =>
  render("carousel", "Carousel", { label: "截图", ...props }, ...slides);
const slide = (name: string) => createElement("a", { key: name, href: `/${name}` }, name);

test("轮播：没有内容时不显示，只有一张时没有箭头、圆点和暂停", async () => {
  assert.equal(await carousel({ autoPlay: true }), "");
  assert.equal(await carousel({}, null, false), "");
  const one = await carousel({ autoPlay: true }, null, slide("甲"), false);
  assert.doesNotMatch(one, /<button/);
  assert.match(one, /aria-label="第 1 张，共 1 张"/);
});

test("轮播：空的不算一张，自动播放才有暂停，脚本接上以前每一张都不锁", async () => {
  const html = await carousel({}, slide("甲"), null, [slide("乙"), slide("丙")]);
  assert.equal(count(html, /aria-roledescription="幻灯片"/g), 3);
  assert.equal(count(html, /aria-current/g), 1);
  assert.doesNotMatch(html, /暂停自动播放| inert/);
  const auto = await carousel({ autoPlay: true }, slide("甲"), slide("乙"));
  assert.match(auto, /aria-label="暂停自动播放"/);
  // 包在一起的算一张
  const wrapped = await carousel({}, createElement(Fragment, null, slide("甲"), slide("乙")));
  assert.equal(count(wrapped, /aria-roledescription="幻灯片"/g), 1);
});
