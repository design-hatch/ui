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
    const fromLibrary = context.parentURL?.includes("/packages/mobile/src/");
    const local = fromLibrary && specifier.startsWith(".");
    return next(local ? `${specifier}.ts` : specifier, context);
  },
});

const library = new URL("../packages/mobile/src/", import.meta.url).href;
const { mergeClasses } = await import(`${library}common/lib.ts`);
const { backgroundOf, hasFont, withClasses } = await import(`${library}parts/classes.ts`);

test("后传入的类名生效，认识带 ui- 前缀的类名", () => {
  const cases: [string, string, string][] = [
    ["rounded-ui-full", "rounded-ui-md", "rounded-ui-md"],
    ["rounded-t-ui-3xl", "rounded-ui-lg", "rounded-ui-lg"],
    ["bg-ui-brand-solid", "bg-ui-error-solid", "bg-ui-error-solid"],
    ["text-ui-lg text-ui-brand-text", "text-ui-sm", "text-ui-brand-text text-ui-sm"],
    ["font-ui-semibold", "font-bold", "font-bold"],
    ["font-ui-semibold", "font-ui-regular", "font-ui-regular"],
    ["min-h-ui-field", "min-h-16", "min-h-16"],
    ["min-h-14", "min-h-ui-row", "min-h-ui-row"],
    ["shadow-none", "shadow-ui-lg", "shadow-ui-lg"],
    ["px-4 py-2", "px-6", "py-2 px-6"],
  ];
  for (const [base, extra, expected] of cases) assert.equal(mergeClasses(base, extra), expected);
});

test("没传类名时内部拼好的原样返回，重复的也不动", () => {
  assert.equal(withClasses("px-4 px-5", undefined), "px-4 px-5");
  assert.equal(withClasses("px-4 px-5", ""), "px-4 px-5");
});

test("认出底色和字体类名", () => {
  assert.equal(backgroundOf("shadow-none bg-ui-bg-page border"), "bg-ui-bg-page");
  for (const names of ["font-bold", "text-ui-lg font-ui-medium", "ios:font-mono"])
    assert.equal(hasFont(names), true, names);
  for (const names of [undefined, "", "text-ui-lg", "text-ui-font-x"])
    assert.equal(hasFont(names), false, String(names));
});
