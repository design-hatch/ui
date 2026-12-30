import assert from "node:assert/strict";
import { test } from "node:test";
import {
  blurryLines,
  cancelledOutlines,
  comparedLetters,
  foreignPrefixes,
  handlesWithoutDeps,
  loosePortals,
  nodesInParagraphs,
  trappedWheels,
  unknownThemeNames,
  untypedButtons,
  viewportSizes,
} from "../src/checks.ts";
import type { RegistryItem } from "../src/items.ts";

/** 只有一个文件的清单，前面空一行，行号从 2 数 */
const item = (content: string): RegistryItem[] => [
  {
    $schema: "",
    name: "sample",
    type: "registry:ui",
    files: [{ path: "ui/sample.tsx", type: "registry:ui", content: `\n${content}` }],
  },
];

type Check = (items: RegistryItem[]) => string[];
/** 每一段都要查出来，而且只查出一处 */
const finds = (check: Check, ...samples: string[]) => {
  for (const sample of samples) {
    const found = check(item(sample));
    assert.equal(found.length, 1, `应该查出一处：${sample}，查出了 ${JSON.stringify(found)}`);
    assert.match(found[0] ?? "", /^ui\/sample\.tsx:2 /);
  }
};
/** 每一段都没有问题，不能报 */
const allows = (check: Check, ...samples: string[]) => {
  for (const sample of samples) assert.deepEqual(check(item(sample)), [], `不该报：${sample}`);
};

test("outline-none 和描边写在同一处才报", () => {
  finds(
    cancelledOutlines,
    '<a className="outline-none focus-visible:outline-2" />',
    '<a className={cx("p-2 outline-none", focusInner)} />',
    'const row = cx("outline-none", active && focusOuter);',
    '<li className="outline-none forced-colors:data-highlighted:outline-2" />',
    'const tab = cx("outline-none", selected && "outline");',
    // 样式只在别的条件下写回来，这一条还是画不出来
    '<a className="outline-none focus-visible:outline-2 forced-colors:outline-solid" />',
    '<li className="outline outline-none data-highlighted:outline-solid" />',
  );
  allows(
    cancelledOutlines,
    // 描边画在 ::after 上、画在里面的元素上，不受影响
    '<a className="outline-none focus-visible:after:outline-2" />',
    '<ul className="outline-none [&_li]:outline-2" />',
    // 又把样式写回来了
    '<li className="outline-none data-highlighted:outline-2 data-highlighted:outline-solid" />',
    '<li className="outline-none forced-colors:outline-solid forced-colors:focus-visible:outline-2" />',
    '<a className="outline-none -outline-offset-2 outline-ui-border-focus" />',
    '<><a className="outline-none" /><b className={focusInner} /></>',
    "// 不写 outline-none focus-visible:outline-2",
  );
});

test("高度和字重的类名要在主题里", () => {
  const css = "--height-soft-control-lg: 48px;\n@utility font-soft-semibold {";
  const check = (content: string) => unknownThemeNames(item(content), css, "soft");
  assert.deepEqual(check('"min-h-soft-control-lg h-soft-control-lg font-soft-semibold"'), []);
  assert.deepEqual(check('"min-h-soft-control-big h-soft-field font-soft-heavy"'), [
    "sample: min-h-soft-control-big",
    "sample: h-soft-field",
    "sample: font-soft-heavy",
  ]);
});

test("sticky 的滚动区写了 overscroll-contain 要报，弹层里的不报", () => {
  finds(trappedWheels, '<nav className="sticky top-0 overflow-y-auto overscroll-contain" />');
  allows(trappedWheels, '<ul className="absolute overflow-y-auto overscroll-contain" />');
});

test("useImperativeHandle 的最后一个参数不是数组要报", () => {
  finds(
    handlesWithoutDeps,
    "useImperativeHandle(ref, () => box.current as HTMLElement);",
    "useImperativeHandle(ref, () => ({ rows: [1, 2] }));",
  );
  allows(
    handlesWithoutDeps,
    "useImperativeHandle(ref, () => box.current as HTMLElement, []);",
    "useImperativeHandle(\n  ref,\n  () => ({ open }),\n  [open],\n);",
  );
});

test("ReactNode 的参数直接放在 <p> 里要报", () => {
  const Note = (body: string) =>
    `const Note = ({ hint }: { hint: ReactNode; open: boolean }) => ${body};`;
  finds(
    nodesInParagraphs,
    Note("<p>{hint}</p>"),
    Note('<p className="text-ui-sm">{open && hint}</p>'),
    Note('<p>{hint ?? "没有说明"}</p>'),
    Note("<BaseField.Description>{hint}</BaseField.Description>"),
  );
  allows(
    nodesInParagraphs,
    Note("<div>{hint}</div>"),
    Note('<p>{hint ? "有说明" : "没有说明"}</p>'),
    Note("<BaseField.Description render={<div />}>{hint}</BaseField.Description>"),
    "const Note = ({ hint }: { hint: string }) => <p>{hint}</p>;",
  );
});

test("<button> 没写 type 要报", () => {
  finds(untypedButtons, "<button onClick={() => open > 1}>好</button>", "<button {...rest} />");
  allows(untypedButtons, '<button {...rest} type="button" />', "<Button>好</Button>");
});

test("1px 的色块和影子要报", () => {
  finds(
    blurryLines,
    '<hr className="h-px bg-ui-border-default" />',
    '<i className="after:w-px" />',
    'const box = "p-2 ring-1 ring-ui-border-default";',
  );
  allows(blurryLines, '<hr className="-ml-px border-t" />', '<b className="ring-10" />');
});

test("弹层没写 container 要报", () => {
  finds(loosePortals, "<Popover.Portal>", "<Popover.Portal keepMounted>");
  allows(loosePortals, "<Popover.Portal keepMounted container={usePopupContainer()}>");
});

test("自己比字母要报，比 Enter、方向键不报", () => {
  finds(
    comparedLetters,
    'if (event.metaKey && event.key === "k") open();',
    'if (event.key.toLowerCase() !== "k") return;',
    'switch (event.key) { case "Enter": pick(); break; case "k": open(); }',
  );
  allows(
    comparedLetters,
    'if (event.key === "Enter" || event.key === " ") pick();',
    'switch (event.key) { case "ArrowDown": move(1); }',
    'switch (size) { case "s": return 1; }',
  );
});

test("相对浏览器的位置和大小要报", () => {
  finds(
    viewportSizes,
    '<div className="fixed inset-0 bg-ui-overlay" />',
    '<div className="max-h-[80vh]" />',
    '<div className="min-h-screen" />',
  );
  allows(
    viewportSizes,
    '<div className="absolute inset-0" />',
    // 拖动时盖住整个屏幕，光标不变回去
    '<div className="fixed inset-0 cursor-col-resize" />',
    '<div className={frame ? "absolute" : "fixed"} />',
    // 拖动时跟着光标的样子，拍完就拿掉，看不见
    'const box = make("fixed top-0 left-0 -z-50 p-6");',
    '<table className="table-fixed" />',
  );
});

test("别的前缀的类名、变量名要报，包名和系统字体名不报", () => {
  const find = (line: string) => foreignPrefixes(new Map([["a.tsx", line]]), ["ui"]);
  assert.deepEqual(find('cx("p-2 bg-ui-bg-page")'), ["a.tsx:1 bg-ui-bg-page"]);
  for (const line of [
    '"bg-ui-bg-page"',
    '"active:rounded-t-ui-3xl"',
    "`rounded-ui-${size}`",
    "`${kind}-ui-sm`",
    '"shadow-(color:--ui-shadow-lg-color)"',
    "var(--color-ui-brand-solid)",
    "`--ui-palette-brand-${step}`",
    'const radius = "ui-full";',
  ])
    assert.equal(find(line).length, 1, `应该查出一处：${line}`);
  for (const line of [
    '"bg-soft-bg-page --soft-palette-brand-50"',
    'import { Button } from "@ui/mobile-soft/button";',
    "ui-monospace, ui-sans-serif, system-ui",
    '"scheme": "ui-showcase"',
    "和 ui-demo 用的是同一套",
  ])
    assert.deepEqual(find(line), [], `不该报：${line}`);
});
