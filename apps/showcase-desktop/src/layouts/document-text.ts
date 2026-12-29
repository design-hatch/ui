import type { JSONContent } from "@tiptap/react";

// 从正文里数字数、取大纲。正文存成 Tiptap 的 JSON。不依赖界面，测试直接加载这个文件

/** 一篇文档的正文 */
export type DocumentContent = JSONContent;

/** 里面的字，不分段 */
const textOf = ({ text = "", content = [] }: DocumentContent): string =>
  text + content.map(textOf).join("");

/** 状态栏上的字数：标点也算，空格和换行不算 */
export const countWords = (content: DocumentContent) =>
  [...textOf(content).replace(/\s/g, "")].length;

/** 一个字、一张图都没有，关掉时不用问 */
export const isBlank = (content: DocumentContent): boolean =>
  !content.text?.trim() &&
  !["image", "table", "horizontalRule"].includes(content.type ?? "") &&
  (content.content ?? []).every(isBlank);

export type OutlineItem = {
  /** 第几个标题，空着的也占一个号 */
  index: number;
  level: number;
  text: string;
};

/** 大纲：正文里的标题，照先后排。还没写字的不列 */
export function outlineOf(content: DocumentContent): OutlineItem[] {
  let index = 0;
  const collect = (node: DocumentContent): OutlineItem[] => {
    if (node.type !== "heading") return (node.content ?? []).flatMap(collect);
    const text = textOf(node).trim();
    const item = { index: index++, level: Number(node.attrs?.["level"] ?? 1), text };
    return text ? [item] : [];
  };
  return collect(content);
}
