"use client";

import { Image } from "@tiptap/extension-image";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import { Placeholder, Selection } from "@tiptap/extensions";
import type { Editor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { goToNextCell, isInTable } from "@tiptap/pm/tables";
import type { EditorView } from "@tiptap/pm/view";
import { cx } from "@/components/ui/lib";

// 富文本支持哪些格式、长什么样。值是 HTML，只有标签，不带类名，所以样子都写在外面这一层上

/** 表格一列最窄多少，放不下时表格自己横着滚动 */
const COLUMN = 80;

/** 支持的格式。没有列在这里的，粘贴进来时只留文字 */
export const richTextFormats = ({
  placeholder,
  editable,
}: {
  placeholder: string;
  editable: boolean;
}) => [
  StarterKit.extend({
    addExtensions() {
      // 链接只留地址：粘贴进来的链接如果带着类名，会用上这个页面的样式，能盖住整页
      return (this.parent?.() ?? []).map((extension) =>
        extension.name === "link"
          ? extension.extend({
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
    dropcursor: { color: false, width: 2, class: "bg-ui-border-selected" },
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
  "[&_h1]:text-ui-xl [&_h2]:text-ui-lg [&_h3]:text-ui-md [&_:is(h1,h2,h3)]:font-semibold",
  // 圆点照设计稿画，直径 4，字从 20 处开始；序号用浏览器自己的
  "[&_li]:relative [&_ul>li]:pl-5 [&_ul>li]:before:absolute [&_ul>li]:before:top-[0.6em] [&_ul>li]:before:left-1 [&_ul>li]:before:size-1 [&_ul>li]:before:rounded-ui-full [&_ul>li]:before:bg-current",
  "[&_ol]:list-decimal [&_ol]:pl-6",
  "[&_blockquote]:border-l-2 [&_blockquote]:border-ui-border-default [&_blockquote]:pl-3 [&_blockquote]:text-ui-text-secondary",
  "[&_code]:font-ui-mono [&_code]:text-ui-sm [&_:not(pre)>code]:rounded-ui-sm [&_:not(pre)>code]:bg-ui-bg-page [&_:not(pre)>code]:px-1",
  "[&_pre]:relative [&_pre]:overflow-x-auto [&_pre]:rounded-ui-md [&_pre]:bg-ui-bg-page [&_pre]:p-3",
  "[&_a]:text-ui-brand-text [&_a]:underline [&_a]:underline-offset-4",
  "[&_img]:block [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-ui-md",
  "[&_.tableWrapper]:relative [&_.tableWrapper]:overflow-x-auto [&_table]:w-full [&_table]:table-fixed [&_table]:border-collapse [&_:is(td,th)]:relative [&_:is(td,th)]:border [&_:is(td,th)]:border-ui-border-default [&_:is(td,th)]:px-3 [&_:is(td,th)]:py-2 [&_:is(td,th)]:text-left [&_:is(td,th)]:align-top [&_th]:bg-ui-bg-page [&_th]:font-medium",
);

/** 编辑时才有的样子：占位文字、选中的图片和格子、失去焦点后仍然标着的选中 */
export const richTextEditing = cx(
  "[&_.is-editor-empty]:before:pointer-events-none [&_.is-editor-empty]:before:float-left [&_.is-editor-empty]:before:h-0 [&_.is-editor-empty]:before:text-ui-text-tertiary [&_.is-editor-empty]:before:content-[attr(data-placeholder)]",
  "[&_img.ProseMirror-selectednode]:outline-2 [&_img.ProseMirror-selectednode]:outline-offset-2 [&_img.ProseMirror-selectednode]:outline-ui-border-selected",
  "[&_.selectedCell]:bg-ui-brand-muted [&_.selection]:bg-ui-brand-muted",
);

/** 编辑器现在的内容。最后空着的段落不算，什么都没写时是空字符串 */
export const readRichText = (editor: Editor) => editor.getHTML().replace(/(?:<p><\/p>)+$/, "");

/** 粘贴进来的图片：允许放图片时留下有网址的，本机上的和写在内容里的都去掉 */
export function cleanPasted(html: string, allowImages: boolean): string {
  // 在编辑器里自己剪切的，原样放回去
  if (html.includes("data-pm-slice")) return html;
  const { body } = new DOMParser().parseFromString(html, "text/html");
  for (const image of body.querySelectorAll("img"))
    if (!allowImages || !/^https?:/i.test(image.getAttribute("src") ?? "")) image.remove();
  return body.innerHTML;
}

/**
 * 把填的链接补成完整的地址，不能用的是 null。
 * example.com 补上 https://，邮箱补上 mailto:；只让用网页、邮箱、电话和站内地址，javascript: 这类不行
 */
export function linkAddress(text: string): string | null {
  const address = text.normalize("NFKC").trim();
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
