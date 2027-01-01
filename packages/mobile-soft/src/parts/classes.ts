/*
 * 组件接外面传来的类名时用：合并、拆开、判断里面写了什么。
 *
 * 只在组件库里用，不对外。应用自己合并类名用 lib 的 mergeClasses。
 */

import { mergeClasses } from "../common/lib";

/** 外面没传时原样返回内部拼好的类名，传了才合并去重 */
export function withClasses(base: string, extra: string | undefined): string {
  return extra ? mergeClasses(base, extra) : base;
}

const SPACING = /^(?:[^\s:]+:)*!?-?(?:p[xytrblse]?|gap(?:-[xy])?)-/;
const BACKGROUND = /^(?:[^\s:]+:)*!?bg-/;
const FONT = /(?:^|\s)(?:[^\s:]+:)*!?font-/;

const split = (names: string | undefined) => (names ?? "").split(/\s+/).filter(Boolean);

/** 把留白、间隔类名和其余的分开：两者要写在不同的层上时用。返回 [留白和间隔, 其余] */
export function splitSpacing(names: string | undefined): [string, string] {
  const all = split(names);
  return [
    all.filter((name) => SPACING.test(name)).join(" "),
    all.filter((name) => !SPACING.test(name)).join(" "),
  ];
}

/** 只留底色类名 */
export function backgroundOf(names: string | undefined): string {
  return split(names)
    .filter((name) => BACKGROUND.test(name))
    .join(" ");
}

/** 有没有自己写字体或字重 */
export function hasFont(names: string | undefined): boolean {
  return FONT.test(names ?? "");
}
