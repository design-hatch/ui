import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const read = (path: string) => readFileSync(join(import.meta.dirname, "../packages", path), "utf8");

/** 一个端能用的主题：共用的，加上它自己的 theme.css 里写的 */
const themeOf = (library: string) => read("tokens/dist/web.css") + read(`${library}/src/theme.css`);

/** 主题变量的开头，和它能写成的类名的开头 */
const KINDS: Record<string, readonly string[]> = {
  "color-": ["bg", "text", "border"],
  "radius-": ["rounded"],
  "text-": ["text"],
  "font-weight-": ["font"],
  "font-": ["font"],
  "shadow-": ["shadow"],
  "leading-": ["leading"],
  "ease-": ["ease"],
  "transition-duration-": ["duration"],
  "height-": ["h", "min-h", "max-h"],
  "width-": ["w"],
  "container-": ["w", "min-w", "max-w"],
};

/** 主题里的每个名字写成类名，按会互相冲突的分组 */
function classGroups(css: string) {
  const theme = [...css.matchAll(/^@theme[^{]*\{([\s\S]*?)\n\}/gm)]
    .map(([, body]) => body)
    .join("\n");
  const groups = new Map<string, string[]>();
  for (const [, name = ""] of theme.matchAll(/^ {2}--([\w-]+):/gm)) {
    // 断点是前缀，不是类名；后两种跟着颜色和字号走
    if (/^breakpoint-|^text-color-|--line-height$/.test(name)) continue;
    const kind = Object.keys(KINDS).find((start) => name.startsWith(`${start}ui-`));
    assert.ok(kind, `主题里的 --${name} 不知道写成什么类名，补进 KINDS`);
    for (const utility of KINDS[kind] ?? []) {
      const key = `${kind}${utility}`;
      groups.set(key, [...(groups.get(key) ?? []), `${utility}-${name.slice(kind.length)}`]);
    }
  }
  return groups;
}

for (const name of ["admin", "desktop", "web"]) {
  // 源码里有只在浏览器里才有的类型，根目录的类型检查认不得，所以运行时再加载
  const source = new URL(`../packages/${name}/src/common/lib.ts`, import.meta.url).href;
  const { mergeClasses }: { mergeClasses: (...classes: string[]) => string } = await import(source);
  const css = themeOf(name);

  test(`${name}：主题里的每个名字 mergeClasses 都认得，后面的盖住前面的`, () => {
    const groups = classGroups(css);
    assert.equal(groups.size > 10, true);
    for (const classes of groups.values())
      for (const [index, before] of classes.entries()) {
        const after = classes[(index + 1) % classes.length] ?? "";
        assert.equal(mergeClasses(before, after), after, `${before} 没有被 ${after} 盖住`);
      }
  });

  test(`${name}：说明是哪种底的类名，后面的盖住前面的`, () => {
    const grounds = [...css.matchAll(/^@utility (ground-ui-\w+)/gm)].map(([, found = ""]) => found);
    assert.ok(grounds.length > 1);
    for (const ground of grounds) {
      const other = grounds.find((found) => found !== ground) ?? "";
      assert.equal(mergeClasses(other, ground), ground);
      assert.equal(mergeClasses(other, `ui-tablet:${ground}`), `${other} ui-tablet:${ground}`);
    }
  });

  test(`${name}：带前缀的和 Tailwind 自带的也能互相盖住，不同的属性不会误删`, () => {
    assert.equal(mergeClasses("min-h-ui-control-md", "min-h-9"), "min-h-9");
    assert.equal(mergeClasses("font-semibold", "font-ui-medium"), "font-ui-medium");
    const both = "text-ui-lg text-ui-brand-text font-ui-sans font-ui-medium leading-ui-tight";
    assert.equal(mergeClasses(both), both);
    assert.equal(mergeClasses("p-4 ui-tablet:p-8", "p-2"), "ui-tablet:p-8 p-2");
  });
}
