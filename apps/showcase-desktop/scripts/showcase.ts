import { parseArgs } from "node:util";
import { SCREEN_NAMES } from "../src/layouts/names.ts";
import { COMPONENTS } from "./boards.ts";
import type { Page, Rect } from "./browser.ts";

// 几个脚本共用：读命令行，打开展示应用里的一个示例或一屏。网址的样子见 src/router.tsx。

export type Size = { width: number; height: number };

/** 看什么：一个组件的示例，或者一整屏 */
export type Subject = { kind: "demo" | "screen"; name: string };

/** 什么样子。没写平台时，示例按 macOS，整屏按画板上画的那个 */
export type Look = { scheme: "light" | "dark"; platform?: "mac" | "windows"; inactive: boolean };

const OPTIONS = {
  port: { type: "string", default: "5200" },
  scheme: { type: "string", default: "light" },
  platform: { type: "string" },
  inactive: { type: "boolean", default: false },
  size: { type: "string" },
  scale: { type: "string" },
  out: { type: "string" },
  specs: { type: "string", default: process.env["DESKTOP_SPECS"] ?? "" },
  quick: { type: "boolean", default: false },
  menus: { type: "boolean", default: false },
} as const;

/** 命令写错了：只说哪里不对，不打印一长串调用位置 */
export function fail(message: string): never {
  console.error(message);
  process.exit(2);
}

function choose<Choice extends string>(option: string, value: string, choices: readonly Choice[]) {
  if (value === "both") return choices;
  const chosen = choices.filter((choice) => choice === value);
  return chosen.length ? chosen : fail(`--${option} 只能是 ${choices.join("、")} 或 both`);
}

/** “button” 是组件的示例，“layout:主窗口_双栏” 是一屏，“layout:主窗口” 是这个布局的全部状态 */
function toSubjects(text: string): Subject[] {
  const layout = /^layout:(.+)$/.exec(text)?.[1];
  if (layout) {
    const names = SCREEN_NAMES.filter((name) => name === layout || name.startsWith(`${layout}_`));
    if (!names.length) fail(`没有“${layout}”这一屏，名字见 src/layouts/names.ts`);
    return names.map((name) => ({ kind: "screen", name }));
  }
  if (!COMPONENTS.some(({ name }) => name === text))
    fail(`没有 ${text} 这个组件。名字见 registry/desktop/registry.ts，整屏写 layout:<屏名>`);
  return [{ kind: "demo", name: text }];
}

/** 读命令行。几个脚本的参数写法一样，各用各的 */
export function readArgs() {
  const { values, positionals } = (() => {
    try {
      return parseArgs({ options: OPTIONS, allowPositionals: true });
    } catch (error) {
      return fail(`参数写错了：${(error as Error).message}`);
    }
  })();
  const { port, scheme, platform, inactive, size, scale, out, specs, quick, menus } = values;
  const [, width, height] = /^(\d+)x(\d+)$/.exec(size ?? "") ?? [];
  if (size && !width) fail(`--size 写成 1104x688 这样，不能是 ${size}`);
  if (scale && !(Number(scale) > 0)) fail(`--scale 是屏幕几倍，不能是 ${scale}`);
  const schemes = choose("scheme", scheme, ["light", "dark"]);
  const platforms = platform ? choose("platform", platform, ["mac", "windows"]) : [undefined];
  return {
    subjects: positionals.flatMap(toSubjects),
    looks: schemes.flatMap((one): Look[] =>
      platforms.map((other) => ({ scheme: one, inactive, ...(other && { platform: other }) })),
    ),
    base: `http://localhost:${port}`,
    ...(width && { size: { width: Number(width), height: Number(height) } }),
    ...(scale && { scale: Number(scale) }),
    out,
    specs,
    quick,
    menus,
  };
}

/** 图片的文件名，默认的样子不写：button.png、button-dark-windows.png */
export const fileName = ({ name }: Subject, { scheme, platform, inactive }: Look) =>
  [name, scheme === "dark" && "dark", platform === "windows" && "windows", inactive && "inactive"]
    .filter(Boolean)
    .join("-");

export function urlOf(base: string, { kind, name }: Subject, look: Look) {
  const url = new URL(`/${kind === "demo" ? "component" : "layout"}/${name}`, base);
  url.searchParams.set("scheme", look.scheme);
  if (look.platform) url.searchParams.set("platform", look.platform);
  if (look.inactive) url.searchParams.set("inactive", "1");
  return url.href;
}

/** 设计稿主窗口的大小 */
const MAIN: Size = { width: 1104, height: 688 };

/** 一屏的画板。类型在 screen-setup.ts，那边的引用不带后缀，由 Node 运行的脚本引不了 */
type Board = Size & { resizable: boolean; platformFixed: boolean; platform?: "mac" | "windows" };

/** 每一屏的画板多大、画的是哪个平台，从展示应用里读，不在这里另抄一份 */
export async function screenSetup(page: Page, base: string, name: string): Promise<Board> {
  // 停在空白页时读不到，先随便开一页
  if ((await page.evaluate(() => location.origin)) !== base) await page.goto(`${base}/layouts`);
  return page.evaluate(
    `import("/src/stage/screen-setup.ts").then(({ setupOf }) => setupOf(${JSON.stringify(name)}))`,
  );
}

/** 打开一个组件的示例。窗口拉高到整块都露出来，返回它的位置 */
export async function showDemo(
  page: Page,
  base: string,
  subject: Subject,
  look: Look,
  size = MAIN,
): Promise<Rect> {
  const { name } = subject;
  await page.resize(size);
  await page.goto(urlOf(base, subject, look));
  // 写错名字时页面照样打得开，只有一句“没有这一页”
  await page.waitFor(
    (id: string) => document.getElementById(id) ?? document.body.innerText.includes("没有这一页"),
    15_000,
    name,
  );
  const problem = await page.evaluate((id: string) => {
    const section = document.getElementById(id);
    if (!section) return "没有这一页";
    const [first] = section.querySelectorAll("[role=alert]");
    if (first?.textContent.startsWith("这个示例打不开")) return first.textContent;
    return section.childElementCount > 1 ? "" : "还没有示例";
  }, name);
  if (problem) throw new Error(problem);
  await page.settle();
  let { height } = size;
  // 示例在 main 里滚动。换行会跟着变，所以多量一次
  for (let tries = 0; tries < 3; tries++) {
    const hidden = await page.evaluate(() => {
      const main = document.querySelector("main");
      return main ? main.scrollHeight - main.clientHeight : 0;
    });
    if (hidden <= 0) break;
    height += hidden;
    await page.resize({ height });
    await page.settle();
  }
  return page.evaluate((id: string) => {
    // 一打开就展开的弹层挂在 body 上，不在示例里面，也要截到
    const boxes = [
      document.getElementById(id),
      ...document.querySelectorAll("body > :not(#root) *"),
    ]
      .filter((element) => element?.checkVisibility())
      .map((element) => (element as Element).getBoundingClientRect())
      .filter(({ width, height }) => width && height);
    // 留一圈，描边和影子才不会被切掉
    const edge = 16;
    const left = Math.max(0, Math.min(...boxes.map((box) => box.left)) - edge);
    const top = Math.max(0, Math.min(...boxes.map((box) => box.top)) - edge);
    const right = Math.min(innerWidth, Math.max(...boxes.map((box) => box.right)) + edge);
    const bottom = Math.min(innerHeight, Math.max(...boxes.map((box) => box.bottom)) + edge);
    return { x: left, y: top, width: right - left, height: bottom - top };
  }, name);
}

/** 打开一屏，窗口和画板一样大 */
export async function showScreen(
  page: Page,
  base: string,
  subject: Subject,
  look: Look,
  size?: Size,
): Promise<undefined> {
  const { name } = subject;
  const { width, height } = size ?? (await screenSetup(page, base, name));
  await page.resize({ width, height });
  await page.goto(urlOf(base, subject, look));
  // 画的是整个桌面时，窗口是一个 iframe，外面自己没有字
  await page.waitFor(
    () =>
      window
        .listDocuments()
        .every(({ body, images }) =>
          Boolean(body?.innerText.trim() || images.length || body?.querySelector("iframe")),
        ),
    15_000,
  );
  const texts = await page.evaluate(() =>
    window.listDocuments().map(({ body }) => body.innerText.trim()),
  );
  const problem = texts.find((text) => /没有这一页|”还没做$/.test(text));
  if (problem) throw new Error(problem);
  await page.settle();
}

/** 打开，返回要截哪一块。整屏的不返回，截整个窗口 */
export const show = (page: Page, base: string, subject: Subject, look: Look, size?: Size) =>
  (subject.kind === "demo" ? showDemo : showScreen)(page, base, subject, look, size);
