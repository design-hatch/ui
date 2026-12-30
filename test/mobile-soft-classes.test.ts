import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

// 组件库的源码引用不写扩展名，nativewind 在 Node 里加载不了：这里只测不依赖界面的部分
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "nativewind") {
      const stub = "export const useUnstableNativeVariable = () => undefined;";
      return { url: `data:text/javascript,${stub}`, shortCircuit: true };
    }
    const fromLibrary = context.parentURL?.includes("/packages/mobile-soft/src/");
    const local = fromLibrary && specifier.startsWith(".");
    return next(local ? `${specifier}.ts` : specifier, context);
  },
});

const library = new URL("../packages/mobile-soft/src/", import.meta.url).href;
const { mergeClasses } = await import(`${library}common/lib.ts`);
const { backgroundOf, hasFont, splitSpacing, withClasses } = await import(
  `${library}parts/classes.ts`
);

test("后传入的类名生效，认识带 soft- 前缀的类名", () => {
  const cases: [string, string, string][] = [
    ["rounded-soft-full", "rounded-soft-md", "rounded-soft-md"],
    ["rounded-t-soft-3xl", "rounded-soft-lg", "rounded-soft-lg"],
    ["bg-soft-brand-solid", "bg-soft-error-solid", "bg-soft-error-solid"],
    ["text-soft-lg text-soft-brand-text", "text-soft-sm", "text-soft-brand-text text-soft-sm"],
    ["font-soft-semibold", "font-bold", "font-bold"],
    ["font-soft-semibold", "font-soft-regular", "font-soft-regular"],
    ["min-h-soft-field", "min-h-16", "min-h-16"],
    ["min-h-14", "min-h-soft-row", "min-h-soft-row"],
    ["shadow-none", "shadow-soft-lg", "shadow-soft-lg"],
    ["px-4 py-2", "px-6", "py-2 px-6"],
  ];
  for (const [base, extra, expected] of cases) assert.equal(mergeClasses(base, extra), expected);
});

test("没传类名时内部拼好的原样返回，重复的也不动", () => {
  assert.equal(withClasses("px-4 px-5", undefined), "px-4 px-5");
  assert.equal(withClasses("px-4 px-5", ""), "px-4 px-5");
});

test("留白和间隔单独分出来", () => {
  assert.deepEqual(splitSpacing("min-h-16 px-8 gap-3 rounded-soft-md active:pt-1"), [
    "px-8 gap-3 active:pt-1",
    "min-h-16 rounded-soft-md",
  ]);
  assert.deepEqual(splitSpacing(undefined), ["", ""]);
});

test("认出底色和字体类名", () => {
  assert.equal(backgroundOf("shadow-none bg-soft-bg-page border"), "bg-soft-bg-page");
  for (const names of ["font-bold", "text-soft-lg font-soft-medium", "ios:font-mono"])
    assert.equal(hasFont(names), true, names);
  for (const names of [undefined, "", "text-soft-lg", "text-soft-font-x"])
    assert.equal(hasFont(names), false, String(names));
});
