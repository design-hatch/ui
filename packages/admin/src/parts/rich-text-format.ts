"use client";

import { Image } from "@tiptap/extension-image";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import { Placeholder, Selection } from "@tiptap/extensions";
import type { Editor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import type { Node } from "@tiptap/pm/model";
import { goToNextCell, isInTable } from "@tiptap/pm/tables";
import type { EditorView } from "@tiptap/pm/view";
import { cx } from "../common/lib.ts";

// 富文本支持哪些格式、长什么样。值是 HTML，只有标签，不带类名，所以样子都写在外面这一层上

/** 表格一列最窄多少，放不下时表格自己横着滚动 */
const COLUMN = 80;

export type RichTextFormatsParams = {
  /** 中途会换，每次画的时候现取 */
  placeholder: () => string;
  editable: boolean;
};

/** 支持的格式。没有列在这里的，粘贴进来时只留文字 */
export const richTextFormats = ({ placeholder, editable }: RichTextFormatsParams) => [
  StarterKit.extend({
    addExtensions() {
      // 链接只留地址：粘贴进来的链接如果带着类名，会用上这个页面的样式，能盖住整页
      return (this.parent?.() ?? []).map((extension) =>
        extension.name === "link"
          ? extension.extend({
              // 在链接后面接着写的不算进链接。中文不打空格，等不到它自己断开
              inclusive: () => false,
              addAttributes: () => ({
                href: {
                  default: null,
                  parseHTML: (element: HTMLElement) => element.getAttribute("href"),
                },
              }),
            })
          : extension,
      );
    },
  }).configure({
    heading: { levels: [1, 2, 3] },
    horizontalRule: false,
    underline: false,
    // 最后是表格、代码时，下面留一行空的，才能接着写
    trailingNode: editable ? {} : false,
    dropcursor: {
      color: false,
      width: 2,
      class: "bg-ui-border-selected forced-colors:bg-[Highlight]",
    },
    link: {
      openOnClick: false,
      defaultProtocol: "https",
      // 写了 https:// 才自动变成链接，不然 readme.md 这样的文件名也会变
      shouldAutoLink: (url) => /^https?:\/\//i.test(url),
      HTMLAttributes: { target: "_blank", rel: "noopener noreferrer nofollow", class: null },
    },
  }),
  Image.configure({ allowBase64: true }),
  Table.extend({
    // 列宽只在编辑器里用，不写进值里
    renderHTML: () => ["table", ["tbody", 0]],
  }).configure({ cellMinWidth: COLUMN }),
  TableRow,
  TableHeader,
  TableCell,
  // 去填链接地址时，选中的字还标着
  Selection,
  Placeholder.configure({ placeholder }),
];

/** 内容的样子，编辑时和只读时一样 */
export const richTextLook = cx(
  "text-ui-md break-words [&_*+:is(p,h1,h2,h3,ul,ol,li,blockquote,pre,.tableWrapper,img)]:mt-3",
  "[&_h1]:text-ui-xl [&_h2]:text-ui-lg [&_h3]:text-ui-md [&_:is(h1,h2,h3)]:font-ui-semibold",
  // 圆点照设计稿画，直径 4，字从 20 处开始；序号用浏览器自己的
  "[&_li]:relative [&_ul>li]:pl-5 [&_ul>li]:before:absolute [&_ul>li]:before:top-[0.6em] [&_ul>li]:before:left-1 [&_ul>li]:before:size-1 [&_ul>li]:before:rounded-ui-full [&_ul>li]:before:bg-current forced-colors:[&_ul>li]:before:bg-[CanvasText]",
  "[&_ol]:list-decimal [&_ol]:pl-6",
  "[&_blockquote]:border-l-2 [&_blockquote]:border-ui-border-default [&_blockquote]:pl-3 [&_blockquote]:text-ui-text-secondary",
  "[&_code]:font-ui-mono [&_code]:text-ui-sm [&_:not(pre)>code]:rounded-ui-sm [&_:not(pre)>code]:bg-ui-bg-page [&_:not(pre)>code]:px-1",
  "[&_pre]:relative [&_pre]:overflow-x-auto [&_pre]:rounded-ui-md [&_pre]:bg-ui-bg-page [&_pre]:p-3 forced-colors:[&_pre]:border",
  "[&_a]:text-ui-brand-text [&_a]:underline [&_a]:underline-offset-4",
  "[&_img]:block [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-ui-md",
  "[&_.tableWrapper]:relative [&_.tableWrapper]:overflow-x-auto [&_table]:w-full [&_table]:table-fixed [&_table]:border-collapse [&_:is(td,th)]:relative [&_:is(td,th)]:border [&_:is(td,th)]:border-ui-border-default [&_:is(td,th)]:px-3 [&_:is(td,th)]:py-2 [&_:is(td,th)]:text-left [&_:is(td,th)]:align-top [&_th]:bg-ui-bg-page [&_th]:font-ui-medium",
);

/** 编辑时才有的样子：占位文字、选中的图片和格子、失去焦点后仍然标着的选中 */
export const richTextEditing = cx(
  "[&_.is-editor-empty]:before:pointer-events-none [&_.is-editor-empty]:before:float-left [&_.is-editor-empty]:before:h-0 [&_.is-editor-empty]:before:text-ui-text-tertiary [&_.is-editor-empty]:before:content-[attr(data-placeholder)]",
  "[&_img.ProseMirror-selectednode]:outline-2 [&_img.ProseMirror-selectednode]:outline-offset-2 [&_img.ProseMirror-selectednode]:outline-ui-border-selected",
  "[&_.selectedCell]:bg-ui-brand-muted [&_.selection]:bg-ui-brand-muted",
  "forced-colors:[&_.selectedCell]:outline-2 forced-colors:[&_.selectedCell]:-outline-offset-2 forced-colors:[&_.selection]:bg-[Highlight] forced-colors:[&_.selection]:text-[HighlightText] forced-colors:[&_.selection]:forced-color-adjust-none",
);

/** 编辑器现在的内容。最后空着的段落不算；没有字、图片和表格时是空字符串，只选了“标题 1”还没写也是 */
export function readRichText(editor: Editor): string {
  let empty = true;
  editor.state.doc.descendants(({ isText, type }) => {
    if (isText || type.name === "image" || type.name === "table") empty = false;
    return empty;
  });
  return empty ? "" : editor.getHTML().replace(/(?:<p><\/p>)+$/, "");
}

/** 内容里现有的图片的地址 */
export function imageSources(doc: Node): Set<string> {
  const sources = new Set<string>();
  doc.descendants(({ type, attrs }) => {
    if (type.name === "image") sources.add(String(attrs["src"]));
  });
  return sources;
}

/**
 * 粘贴进来的图片：允许放图片时留下有网址的，本机上的和写在内容里的都去掉。
 * own 是在这个编辑器里剪切、复制的图片，原样放回去
 */
export function cleanPasted(html: string, allowImages: boolean, own: ReadonlySet<string>): string {
  const { body } = new DOMParser().parseFromString(html, "text/html");
  for (const image of body.querySelectorAll("img")) {
    const src = image.getAttribute("src") ?? "";
    if (!own.has(src) && !(allowImages && /^https?:/i.test(src))) image.remove();
  }
  return body.innerHTML;
}

/** 这段 HTML 里没有字，也没有图片 */
export function isBlank(html: string): boolean {
  const { body } = new DOMParser().parseFromString(html, "text/html");
  return !body.textContent?.trim() && !body.querySelector("img");
}

/**
 * 把填的链接补成完整的地址，不能用的是 null。
 * example.com 补上 https://，邮箱补上 mailto:；只让用网页、邮箱、电话和站内地址，javascript: 这类不行
 */
export function linkAddress(text: string): string | null {
  // 全角的网址换成半角，只换到第一个斜杠为止：后面的路径里，全角的逗号、括号可能就是它的名字
  const address = text.trim().replace(/^[^/?#]+/, (head) => head.normalize("NFKC"));
  if (address === "" || /\s/.test(address)) return null;
  if (/^(?:https?:\/\/[^/]|mailto:.|tel:.)/i.test(address)) return address;
  if (/^[/#]/.test(address)) return address;
  if (/^[^@:/]+@[^@:/]+\.[^@:/]+$/.test(address)) return `mailto:${address}`;
  if (/^(?:[^\s:/?#@]+\.)+[^\s:/?#@.]{2,}(?::\d+)?(?:[/?#]|$)/.test(address))
    return `https://${address}`;
  return null;
}

/**
 * 按 Tab 要不要离开编辑区。列表里 Tab 是缩进，表格里是换格子，走到头了就让浏览器去下一个控件，
 * 不再新增一行，也不把最外层的列表拆掉
 */
export function leavesByTab(editor: Editor, view: EditorView, event: KeyboardEvent): boolean {
  if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey) return false;
  const { state } = view;
  const { $from } = state.selection;
  let lists = 0;
  for (let depth = $from.depth; depth > 0; depth -= 1) {
    const { name } = $from.node(depth).type;
    if (name === "listItem") lists += 1;
    if (name === "tableCell" || name === "tableHeader") break;
  }
  if (event.shiftKey ? lists > 1 : lists > 0 && editor.can().sinkListItem("listItem")) return false;
  return !isInTable(state) || !goToNextCell(event.shiftKey ? -1 : 1)(state);
}
