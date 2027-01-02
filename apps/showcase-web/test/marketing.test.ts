import assert from "node:assert/strict";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { type ComponentType, createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer, type ViteDevServer } from "vite";
import { watchEnd } from "../../../packages/web/src/parts/countdown-end.ts";

let vite: ViteDevServer;
before(async () => {
  vite = await createServer({
    root: join(import.meta.dirname, ".."),
    // 不和开着的展示应用、别的测试共用缓存，免得互相清掉
    cacheDir: "node_modules/.vite-marketing",
    logLevel: "error",
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true },
  });
});
after(() => vite.close());

/** 组件库的写文件名，展示应用里拼好的成品写 components/ 加文件名 */
async function render(file: string, name: string, props: object) {
  const own = file.startsWith("components/");
  const exports = await vite.ssrLoadModule(own ? `/src/${file}.tsx` : `@ui/web/${file}`);
  return renderToString(createElement(exports[name] as ComponentType<object>, props));
}

/** 去掉标签和 React 夹在文字中间的注释，只留看得到的字 */
const words = (html: string) => html.replace(/<!--.*?-->|<[^>]+>/g, "");
const count = (html: string, part: string) => html.split(part).length - 1;

const END = "2027-01-01T00:00:00+08:00";
const earlier = (seconds: number) => new Date(new Date(END).getTime() - seconds * 1000);
const countdown = (props: object) =>
  render("countdown", "Countdown", { to: END, ended: "活动已结束", ...props });

test("倒计时：传了服务器的时间，HTML 里就有数字，读屏念到分钟", async () => {
  const html = await countdown({ now: earlier(2 * 86_400 + 3 * 3600 + 4 * 60 + 5) });
  assert.equal(words(html), "02天03时04分05秒还剩 2 天 3 小时 4 分钟");
  assert.ok(words(await countdown({ now: earlier(59) })).endsWith("不到 1 分钟"));
  // 不满一秒的算一秒，不提前显示 0
  assert.ok(words(await countdown({ now: earlier(0.2) })).startsWith("00天00时00分01秒"));
});

test("倒计时：没传现在的时间，或者写错了，先不显示数字，也不说成已经结束", async () => {
  for (const now of [undefined, "不是时间", Number.NaN]) {
    const text = words(await countdown({ now }));
    assert.equal(text, "--天--时--分--秒", String(now));
  }
});

test("倒计时：打开时已经过了，直接显示结束说明；截止时间写错时不显示", async () => {
  for (const seconds of [0, -1, -86_400])
    assert.equal(words(await countdown({ now: earlier(seconds) })), "活动已结束");
  for (const to of ["", "不是时间", Number.NaN])
    assert.equal(await countdown({ to, now: earlier(10) }), "", String(to));
});

test("倒计时：念结束说明的区域一直在页面里", async () => {
  for (const seconds of [90, 0])
    assert.equal(count(await countdown({ now: earlier(seconds) }), 'role="status"'), 1);
});

test("倒计时：之前在倒数就执行 onEnd，换成已经过去的时间也算，打开时已经结束的不算", () => {
  const counted = watchEnd();
  assert.deepEqual([counted(100, 2), counted(100, 1), counted(100, 0)], [false, false, true]);
  const moved = watchEnd();
  assert.deepEqual([moved(100, 60), moved(5, 0)], [false, true]);
  const late = watchEnd();
  assert.deepEqual([late(100, 0), late(100, 0)], [false, false]);
});

test("倒计时：同一个截止时间只执行一次，换了新的再算", () => {
  const reached = watchEnd();
  assert.deepEqual([reached(100, 1), reached(100, 0)], [false, true]);
  // 到点后又校准出还剩一秒
  assert.deepEqual([reached(100, 1), reached(100, 0)], [false, false]);
  assert.deepEqual([reached(200, 1), reached(200, 0)], [false, true]);
});

const columns = [
  { value: "free", title: "免费版" },
  { value: "team", title: "团队版", highlighted: true },
];
const table = (props: object) =>
  render("compare-table", "CompareTable", {
    label: "方案对比",
    columns,
    groups: [{ title: "协作", rows: [{ title: "成员权限", values: { free: false, team: true } }] }],
    ...props,
  });

test("对比表：打勾和横线都有给读屏的字，没写的不当成不包含", async () => {
  // 完整的表格和手机上一次看一列的各写一遍
  const html = await table({});
  assert.equal(count(html, ">不包含<"), 2);
  assert.equal(count(html, ">包含<"), 2);
  const missing = await table({ groups: [{ rows: [{ title: "成员权限", values: { free: 0 } }] }] });
  assert.equal(count(missing, ">没有说明<"), 2);
  assert.equal(count(missing, ">不包含<"), 0);
  assert.equal(count(missing, ">0</td>"), 2);
});

test("对比表：手机上先看突出的一列，其余的也在 HTML 里", async () => {
  const shown = (html: string) =>
    [
      ...html.matchAll(
        /<div([^>]*)><table class="w-full table-fixed.*?<caption[^>]*>(.*?)<\/caption>/g,
      ),
    ].map(([, attributes = "", caption = ""]) => [words(caption), !attributes.includes("hidden")]);
  assert.deepEqual(shown(await table({})), [
    ["方案对比：免费版", false],
    ["方案对比：团队版（推荐）", true],
  ]);
  // 没有突出的看第一列
  assert.deepEqual(
    shown(await table({ columns: columns.map(({ value, title }) => ({ value, title })) })),
    [
      ["方案对比：免费版", true],
      ["方案对比：团队版", false],
    ],
  );
});

test("对比表：只剩一列时不用切换，没有列或没有要比的项目时不显示", async () => {
  assert.equal(count(await table({}), 'role="radiogroup"'), 1);
  assert.equal(count(await table({ columns: columns.slice(1) }), 'role="radiogroup"'), 0);
  assert.equal(await table({ columns: [] }), "");
  for (const groups of [[], [{ title: "协作", rows: [] }]])
    assert.equal(await table({ groups }), "");
});

test("对比表：都没写说明和按钮时，不留空的行", async () => {
  assert.ok(!words(await table({})).includes("操作"));
  const html = await table({ columns: [{ ...columns[0], description: "¥0" }, columns[1]] });
  assert.ok(html.includes(">说明<") && !html.includes(">操作<"));
});

const qr = (props: object) =>
  render("components/qr-code", "QrCode", { label: "下载应用的二维码", ...props });
const image = createElement("img", { src: "/qr.svg", alt: "" });

test("二维码：能扫时是一张有名称的图片，还没有图片时是加载中", async () => {
  const ready = await qr({ image, description: "用手机扫码下载" });
  assert.ok(ready.includes('role="img" aria-label="下载应用的二维码"'), ready);
  for (const props of [{}, { image: null }, { image, state: "loading" }]) {
    const html = await qr({ ...props, description: "用手机扫码下载" });
    assert.ok(html.includes('aria-busy="true"') && !html.includes("<img"), html);
    assert.equal(words(html), "正在生成");
  }
});

test("二维码：过期后不再显示旧的，没传 onRefresh 就没有按钮", async () => {
  const html = await qr({ image, state: "expired", description: "活动已经结束" });
  assert.ok(!html.includes("<img") && !html.includes("<button"), html);
  assert.ok(html.includes('role="group"'));
  assert.ok(words(html).endsWith("二维码已过期。活动已经结束"));
  assert.ok((await qr({ state: "expired", onRefresh() {} })).includes("<button"));
});

test("二维码：说明的区域一直在页面里", async () => {
  for (const state of ["ready", "expired", "loading"])
    assert.equal(count(await qr({ image, state }), 'role="status"'), 1);
});

const card = (props: object) =>
  render("components/pricing-card", "PricingCard", {
    name: "团队版",
    price: "¥36",
    action: { label: "免费试用", href: "/signup" },
    features: [],
    ...props,
  });

test("价格卡：说明里放列表也是合法的 HTML，没写的不留空位", async () => {
  const list = createElement("ul", null, createElement("li", null, "含税"));
  const html = await card({ description: list, billing: list });
  assert.ok(!html.includes("<p"), html);
  assert.equal(count(await card({}), "<ul"), 0);
  assert.equal(words(await card({ description: null, billing: false })), "团队版¥36免费试用");
});

test("价格卡：只有推荐的一档有标签", async () => {
  assert.ok(words(await card({ variant: "featured" })).includes("推荐"));
  assert.ok(!words(await card({ badge: "推荐" })).includes("推荐"));
  assert.ok((await card({ level: 2 })).includes("<h2"));
});

test("价格卡：按不能断开的最长一段算字号，不换行的空格不算断开", async () => {
  const ems = async (price: unknown) =>
    Number(/--ui-price-ems:([\d.]+)/.exec(await card({ price }))?.[1]).toFixed(2);
  // 逗号和不换行的空格算 0.3，其余算 0.7
  assert.equal(await ems("¥1,280,000"), "6.20");
  assert.equal(await ems("1\u202f280\u202f000\u00a0€"), "6.50");
  assert.equal(await ems("¥36 / 人"), "2.10");
  assert.equal(await ems([createElement("s", { key: 1 }, "¥45"), " ", 36]), "2.10");
  assert.equal(await ems(null), "1.00");
});

test("下载按钮：站内的页面走路由，写了 download 的文件和外站用普通链接", async () => {
  const { LinkProvider } = await vite.ssrLoadModule("@ui/web/nav-link");
  const { DownloadButton } = await vite.ssrLoadModule("/src/components/download-button.tsx");
  const routed = (props: object) => {
    const button = createElement(DownloadButton, {
      icon: createElement("svg"),
      platform: "Mac",
      href: "/files/app.dmg",
      ...props,
    });
    const component = (rest: object) => createElement("a", { ...rest, "data-router": "" });
    return renderToString(createElement(LinkProvider, { component }, button)).includes(
      "data-router",
    );
  };
  for (const props of [{}, { download: false }, { download: undefined }])
    assert.ok(routed(props), JSON.stringify(props));
  for (const props of [{ download: true }, { download: "" }, { download: "a.dmg" }])
    assert.ok(!routed(props), JSON.stringify(props));
  assert.ok(!routed({ external: true }) && !routed({ href: "#top" }));
});

test("头像：取看到的第一个字，跳过前面的空格，旗帜和组合的表情不拆开", async () => {
  const letter = async (name: string) => words(await render("avatar", "Avatar", { name }));
  for (const [name, want] of [
    ["林晓", "林"],
    ["  林晓", "林"],
    ["🇨🇳 队", "🇨🇳"],
    ["👩‍💻 小组", "👩‍💻"],
    ["e\u0301cole", "e\u0301"],
    ["𠮷野", "𠮷"],
    ["  ", ""],
    ["", ""],
  ] as const)
    assert.equal(await letter(name), want, JSON.stringify(name));
});

test("下载按钮、团队成员：读屏听得出是下载，姓名用第一个字当头像", async () => {
  const button = await render("components/download-button", "DownloadButton", {
    icon: createElement("svg"),
    platform: "Windows",
    href: "/download",
  });
  assert.equal(words(button), "下载 Windows");
  const member = { name: "林晓", role: "产品设计", variant: "avatar" };
  assert.equal(
    words(await render("components/team-member", "TeamMember", member)),
    "林林晓产品设计",
  );
});
