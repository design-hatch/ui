import assert from "node:assert/strict";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { type ComponentType, createElement, Fragment } from "react";
import { renderToString } from "react-dom/server";
import { createServer, type ViteDevServer } from "vite";
import { checkFiles } from "../../../packages/base-web/src/media/file-check.ts";
import {
  describeRules,
  explainRejected,
  formatNames,
} from "../../../packages/web/src/parts/file-rules.ts";
import { formatSize } from "../src/components/file-size.ts";

let vite: ViteDevServer;
before(async () => {
  vite = await createServer({
    root: join(import.meta.dirname, ".."),
    // 不和开着的展示应用、别的测试共用缓存，免得互相清掉
    cacheDir: "node_modules/.vite-choice-upload",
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

type Option = {
  value: string;
  label: string;
  title: string;
  description?: string;
  disabled?: boolean;
};
const options: Option[] = [
  { value: "a", label: "甲", title: "甲" },
  { value: "b", label: "乙", title: "乙", description: "说明" },
];
/** 选项卡片的每一项放在里面，单选写成数组，两种都用上面那几项 */
async function group(
  name: "RadioGroup" | "ChoiceCards",
  props: { options: Option[]; [name: string]: unknown },
) {
  if (name === "RadioGroup") return render("radio", name, props);
  const { ChoiceCard } = await vite.ssrLoadModule("@ui/web/choice-card");
  const { options: items, ...rest } = props;
  const children = items.map((item) => createElement(ChoiceCard, { key: item.value, ...item }));
  return render("choice-card", name, { ...rest, children });
}
const groups = [
  ["单选", "RadioGroup"],
  ["选项卡片", "ChoiceCards"],
] as const;

for (const [title, name] of groups) {
  test(`${title}：选中的不在选项里时算没有选，提交时也不带`, async () => {
    const picked = await group(name, { label: "选", name: "x", options, value: "b" });
    assert.equal(count(picked, 'aria-checked="true"'), 1);
    assert.match(picked, /<input[^>]*checked=""[^>]*value="b"/);
    for (const value of ["gone", null]) {
      const html = await group(name, { label: "选", name: "x", options, value });
      assert.equal(count(html, 'aria-checked="true"'), 0);
      assert.doesNotMatch(html, /<input[^>]*checked=""/);
    }
  });

  test(`${title}：整组只停一次 Tab，选中的不能选、一项都没有时也不报错`, async () => {
    const html = await group(name, { label: "选", options, defaultValue: "a" });
    assert.ok(count(html, 'tabindex="0"') <= 1, html);
    const locked = options.map((option, index) => ({ ...option, disabled: index === 0 }));
    assert.match(
      await group(name, { label: "选", options: locked, defaultValue: "a" }),
      /aria-checked="true"[^>]*aria-disabled="true"|aria-disabled="true"[^>]*aria-checked="true"/,
    );
    assert.ok(words(await group(name, { label: "选", options: [] })).includes("选"));
  });
}

test("单选：没写 name 时服务端补一个，脚本接上之前一组里也只能选中一个", async () => {
  const names = async (props: object) => {
    const html = await render("radio", "RadioGroup", { label: "选择", options, ...props });
    return [...html.matchAll(/<input type="radio"[^>]*?\bname="([^"]*)"/g)].map(([, name]) => name);
  };
  const [first, second] = await names({});
  assert.ok(first && first === second);
  assert.deepEqual(await names({ name: "plan" }), ["plan", "plan"]);
});

test("选项卡片：多选时不在选项里的不算", async () => {
  const html = await group("ChoiceCards", {
    label: "选",
    name: "x",
    multiple: true,
    options,
    value: ["b", "gone"],
  });
  assert.equal(count(html, 'aria-checked="true"'), 1);
  assert.ok(!html.includes("gone"));
});

test("选项卡片：放进数组、片段里的都算，别的东西不算", async () => {
  const { ChoiceCard } = await vite.ssrLoadModule("@ui/web/choice-card");
  const card = (value: string) => createElement(ChoiceCard, { key: value, value, title: value });
  const children = [
    createElement(Fragment, { key: "more" }, card("a"), false, card("b")),
    card("c"),
  ];
  const html = await render("choice-card", "ChoiceCards", { label: "选", children, value: "b" });
  assert.equal(count(html, 'role="radio"'), 3);
  assert.equal(count(html, 'aria-checked="true"'), 1);
});

test("进度：超出范围的算最近的一头，不是数字的算 0，没做完时不写 100%", async () => {
  for (const [file, name] of [
    ["progress-bar", "ProgressBar"],
    ["progress-ring", "ProgressRing"],
  ] as const)
    for (const [value, state, now] of [
      [60.4, undefined, 60],
      [-5, undefined, 0],
      [Number.NaN, undefined, 0],
      [99.9, undefined, 99],
      [250, undefined, 100],
      [Number.POSITIVE_INFINITY, undefined, 100],
      [40, "success", 100],
      [Number.NaN, "error", 0],
    ] as const) {
      const html = await render(file, name, { label: "上传", value, state });
      assert.ok(html.includes(`aria-valuenow="${now}"`), `${name} ${value} ${state}：${html}`);
      assert.ok(!html.includes("NaN"));
    }
});

test("支付方式标志：旁边有名称时读屏跳过，单独放时念名称", async () => {
  for (const [method, label] of [
    ["wechatpay", "微信支付"],
    ["alipay", "支付宝"],
  ]) {
    assert.ok(
      !(await render("components/payment-logo", "PaymentLogo", { method })).includes("aria-label"),
    );
    const alone = await render("components/payment-logo", "PaymentLogo", { method, alone: true });
    assert.ok(alone.includes(`aria-label="${label}"`), alone);
  }
});

const upload = (props: object) =>
  render("components/file-upload", "FileUpload", {
    label: "附件",
    name: "x",
    files: [],
    onSelect: () => {},
    onRemove: () => {},
    ...props,
  });

test("文件上传：只交传好的，进度不是数字时算 0", async () => {
  const html = await upload({
    files: [
      { id: "1", name: "一.pdf", state: "done", value: "/files/1" },
      { id: "2", name: "二.pdf", state: "uploading", progress: Number.NaN },
      { id: "3", name: "三.pdf", state: "error" },
      { id: "4", name: "四.pdf", state: "done", size: 0 },
    ],
  });
  const sent = [...html.matchAll(/<input type="hidden"[^>]*value="([^"]*)"/g)].map(([, id]) => id);
  assert.deepEqual(sent, ["/files/1", "4"]);
  assert.ok(html.includes('aria-valuenow="0"'));
  assert.ok(words(html).includes("0 KB"));
  // 不能重试时，不说“请重试”
  assert.ok(words(html).includes("没有传完，请移除后重新选择") && !words(html).includes("重试"));
});

test("文件上传：说明照规则写，自己写了就用自己的", async () => {
  assert.ok(
    words(await upload({ accept: ".pdf", maxMB: 5 })).includes("支持 PDF，单个不超过 5 MB"),
  );
  assert.ok(words(await upload({ accept: ".pdf", description: "合同" })).endsWith("合同"));
  assert.ok(words(await upload({})).endsWith("或拖到这里"));
});

/** 放进表单项里的拖放区 */
async function renderDropZone(field: object) {
  const { Field } = await vite.ssrLoadModule("@ui/web/field");
  const { DropZone } = await vite.ssrLoadModule("@ui/web/drop-zone");
  const zone = createElement(DropZone, { max: 1, onSelect: () => {}, children: "选择表格" });
  return renderToString(createElement(Field, { label: "名单", ...field }, zone));
}

test("拖放区：放进表单项，出错和禁用跟着它，标题和它关联", async () => {
  const normal = await renderDropZone({ description: "支持 CSV" });
  const input = normal.match(/<input[^>]*type="file"[^>]*>/)?.[0] ?? "";
  assert.doesNotMatch(input, /disabled=|data-invalid|multiple/);
  const id = input.match(/\bid="([^"]+)"/)?.[1];
  assert.ok(id && normal.includes(`for="${id}"`), normal);
  assert.match(await renderDropZone({ error: "格式不对" }), /<input[^>]*data-invalid/);
  assert.match(await renderDropZone({ disabled: true }), /<input[^>]*disabled=""/);
});

test("拖放区：不放进表单项时，说明和错误写在框里，读屏也念得到", async () => {
  const zone = (props: object) =>
    render("drop-zone", "DropZone", { label: "名单", onSelect: () => {}, ...props });
  const noted = await zone({ description: "支持 CSV" });
  assert.equal(words(noted), "选择文件或拖到这里支持 CSV");
  const id = noted.match(/aria-describedby="([^"]+)"/)?.[1];
  assert.ok(id && noted.includes(`id="${id}"`), noted);
  const wrong = await zone({ title: "选择名单", description: "支持 CSV", error: "表头不对" });
  assert.equal(words(wrong), "选择名单或拖到这里表头不对");
  assert.match(wrong, /<input[^>]*aria-invalid="true"/);
});

test("列表行：换了标签样子不变，左右不写就没有多余的格子", async () => {
  const row = (props: object) => render("list-row", "ListRow", { children: "中", ...props });
  const plain = await row({});
  assert.equal(count(plain, "<div"), 2);
  assert.equal((await row({ as: "li" })).replace("<li", "<div").replace("</li>", "</div>"), plain);
  assert.equal(words(await row({ leading: "左", trailing: "右" })), "左中右");
});

test("文件规则：格式写成访客认得的名字，只收一种 Word 时写清是哪种", () => {
  assert.deepEqual(formatNames(".pdf, .doc,.DOCX,image/*"), ["PDF", "Word", "图片"]);
  assert.deepEqual(formatNames(".docx"), ["DOCX"]);
  assert.deepEqual(formatNames(".jpg,.jpeg,image/jpeg,image/png,.zip"), ["JPG", "PNG", "ZIP"]);
  assert.deepEqual(formatNames("*/*"), []);
  assert.deepEqual(formatNames(), []);
  assert.equal(
    describeRules({ accept: ".pdf,.doc,.docx,image/*", maxMB: 20 }),
    "支持 PDF、Word、图片，单个不超过 20 MB",
  );
  assert.equal(describeRules({ accept: "image/*" }, 9), "支持图片，最多 9 个");
  assert.equal(describeRules({}, 1), "");
});

test("文件规则：有一种说不出名字时，整句都不写", () => {
  assert.deepEqual(formatNames("application/vnd.oasis.opendocument.text,text/markdown"), [
    "ODT",
    "MD",
  ]);
  // 没列在表里的，短的照写
  assert.deepEqual(formatNames(".dwg,.tar.gz,application/wasm"), ["DWG", "TAR.GZ", "WASM"]);
  for (const accept of ["application/*", "application/vnd.example.report", "*"]) {
    assert.deepEqual(formatNames(`${accept},.pdf`), [], accept);
    assert.equal(describeRules({ accept, maxMB: 5 }), "单个不超过 5 MB");
  }
  assert.equal(
    explainRejected([{ file: { name: "a.png" }, reason: "type" }], { accept: "application/*" }),
    "“a.png”格式不支持，请换一个文件",
  );
});

test("文件规则：看扩展名和类型，大小写不分，系统认不出类型时也能选", () => {
  const file = (name: string, type = "", size = 1) => ({ name, type, size });
  const ok = (accept: string, item: ReturnType<typeof file>) =>
    checkFiles([item], { accept }).accepted.length === 1;
  assert.ok(ok(".pdf", file("A.PDF")));
  assert.ok(ok("image/*", file("照片.HEIC")));
  assert.ok(ok("image/*", file("照片", "image/png")));
  assert.ok(ok("application/pdf", file("a.pdf")));
  assert.ok(ok("image/jpeg", file("a.jpg")));
  assert.ok(!ok(".pdf", file("a.pdf.exe")));
  assert.ok(!ok("image/*", file("录屏.mov", "video/quicktime")));
  assert.ok(ok("", file("什么都行")));
});

test("文件规则：同一种格式的几个扩展名和类型，写了一个就都认", () => {
  const ok = (accept: string, name: string, type = "") =>
    checkFiles([{ name, type, size: 1 }], { accept }).accepted.length === 1;
  for (const [accept, name, type] of [
    [".jpg,.png", "IMG_1.JPEG", "image/jpeg"],
    [".jpeg", "a.jpg"],
    [".tif", "a.tiff"],
    [".htm", "a.html"],
    // 手机给的文件可能没有扩展名，或者看起来像有
    [".pdf", "合同", "application/pdf"],
    [".pdf", "发票2026.12", "application/pdf"],
    // 系统没给类型
    ["text/plain", "a.txt"],
    ["audio/mpeg", "a.mp3"],
    ["video/quicktime", "a.mov"],
    ["image/svg+xml", "a.svg"],
    ["text/markdown", "a.md"],
    ["video/*", "a.3gp"],
    ["application/*", "a.zip"],
    // Windows 上的 CSV、ZIP
    [".csv", "a.csv", "application/vnd.ms-excel"],
    ["application/zip", "a.zip", "application/x-zip-compressed"],
    [".tar.gz", "a.tar.gz"],
    // 不带点的浏览器当成没写
    ["pdf", "a.png"],
  ] as const)
    assert.ok(ok(accept, name, type), `${accept} 应该收 ${name}`);
  for (const [accept, name, type] of [
    [".jpg,.png", "a.gif", "image/gif"],
    [".xls", "a.csv", "application/vnd.ms-excel"],
    [".doc", "a.docx"],
    [".pdf", "合同"],
    ["image/*", "a.pdf"],
  ] as const)
    assert.ok(!ok(accept, name, type), `${accept} 不该收 ${name}`);
});

test("文件规则：没收下的写清是哪个、为什么、怎么改", () => {
  const rules = { accept: ".pdf,.doc,.docx,image/*", maxMB: 20 };
  const MB = 1024 * 1024;
  const file = (name: string, size = 1) => ({ name, type: "", size });
  const explain = (files: ReturnType<typeof file>[], more: object = {}, max?: number) => {
    const { accepted, rejected } = checkFiles(files, { ...rules, ...more });
    return [accepted.map(({ name }) => name), explainRejected(rejected, { ...rules, max })];
  };
  assert.deepEqual(explain([file("a.pdf", 20 * MB)]), [["a.pdf"], ""]);
  assert.deepEqual(explain([file("录屏.mov")]), [
    [],
    "“录屏.mov”格式不支持，请换成 PDF、Word 或图片",
  ]);
  assert.deepEqual(explain([file("a.pdf", 20 * MB + 1), file("b.pdf")]), [
    ["b.pdf"],
    "“a.pdf”超过 20 MB，请压缩后再选",
  ]);
  assert.deepEqual(explain([file("a.pdf"), file("b.pdf"), file("c.pdf")], { room: 1 }, 3), [
    ["a.pdf"],
    "最多放 3 个文件，“b.pdf”等 2 个文件没有加上",
  ]);
  // 已经比最多的还多时，一个都不收
  assert.deepEqual(explain([file("a.pdf")], { room: -1 }, 1)[0], []);
  assert.deepEqual(explain([file("资料.pdf")], { folders: new Set(["资料.pdf"]) }), [
    [],
    "“资料.pdf”是文件夹，请选里面的文件",
  ]);
});

test("文件大小：换单位的地方不写成 1024 KB", () => {
  for (const [bytes, text] of [
    [0, "0 KB"],
    [Number.NaN, "0 KB"],
    [1, "1 KB"],
    [1024 * 1024 - 1, "1 MB"],
    [2.4 * 1024 * 1024, "2.4 MB"],
    [1024 ** 3 - 1, "1 GB"],
  ] as const)
    assert.equal(formatSize(bytes), text);
});

const consent = (props: object) =>
  render("components/cookie-consent", "CookieConsent", {
    open: true,
    onDecide: () => {},
    options: [{ value: "x", label: "统计", description: "说明" }],
    ...props,
  });

test("Cookie 提示：服务端就分得清开着还是关着，不会闪一下", async () => {
  assert.match(await consent({}), /^<section[^>]*data-shown="true"/);
  assert.doesNotMatch(await consent({ open: false }), /^<section[^>]*data-shown=/);
});

test("Cookie 提示：没选过时只开着必要的，以前同意过、现在没有的不算", async () => {
  assert.equal(count(await consent({ view: "detail" }), 'aria-checked="true"'), 1);
  const html = await consent({ view: "detail", value: ["x", "gone"] });
  assert.equal(count(html, 'aria-checked="true"'), 2);
});
