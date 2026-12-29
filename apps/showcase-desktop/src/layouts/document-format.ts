import { Image } from "@tiptap/extension-image";
import { TaskList } from "@tiptap/extension-list";
import { TableKit } from "@tiptap/extension-table";
import { Placeholder, Selection } from "@tiptap/extensions";
import { type Editor, Extension, generateHTML } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { cx } from "@/components/ui/lib";
import { findPlugin } from "./document-find";
import { DocumentTask } from "./document-task";
import type { DocumentContent } from "./document-text";

// 正文支持哪些格式、长什么样

/** 段落的几种样子。note 是标题下面写时间、人名的那种小字 */
export const PARAGRAPH_STYLES = [
  { value: "text", label: "正文" },
  { value: "1", label: "标题 1" },
  { value: "2", label: "标题 2" },
  { value: "3", label: "标题 3" },
  { value: "note", label: "说明" },
] as const;
export type ParagraphStyle = (typeof PARAGRAPH_STYLES)[number]["value"];

export function setParagraphStyle(editor: Editor, style: ParagraphStyle) {
  const chain = editor.chain().focus();
  if (style === "1" || style === "2" || style === "3")
    chain.setHeading({ level: Number(style) as 1 | 2 | 3 }).run();
  else
    chain
      .setParagraph()
      .updateAttributes("paragraph", { note: style === "note" })
      .run();
}

export const paragraphStyleOf = (editor: Editor): ParagraphStyle =>
  editor.isActive("heading")
    ? (String(editor.getAttributes("heading")["level"]) as ParagraphStyle)
    : editor.getAttributes("paragraph")["note"]
      ? "note"
      : "text";

const ParagraphNote = Extension.create({
  name: "paragraphNote",
  addGlobalAttributes: () => [
    {
      types: ["paragraph"],
      attributes: {
        note: {
          default: false,
          parseHTML: (element: HTMLElement) => element.hasAttribute("data-note"),
          renderHTML: ({ note }: { note?: boolean }) => (note ? { "data-note": "" } : {}),
        },
      },
    },
  ],
});

const Find = Extension.create({ name: "find", addProseMirrorPlugins: () => [findPlugin()] });

export const documentFormats = () => [
  StarterKit.extend({
    addExtensions() {
      return (this.parent?.() ?? []).map((extension) => {
        // 在链接后面接着写的不算进链接。中文不打空格，等不到它自己断开
        if (extension.name === "link") return extension.extend({ inclusive: () => false });
        // 自带的 ⇧⌘S 和“另存为”撞了
        if (extension.name === "strike")
          return extension.extend({
            addKeyboardShortcuts() {
              return { "Mod-Shift-x": () => this.editor.commands.toggleStrike() };
            },
          });
        return extension;
      });
    },
  }).configure({
    heading: { levels: [1, 2, 3] },
    // 自己补一行空的会算成改过。在最后面点一下时再补，见 document-editor.tsx
    trailingNode: false,
    dropcursor: { color: false, width: 2, class: "bg-ui-border-selected" },
    link: {
      openOnClick: false,
      defaultProtocol: "https",
      // 写了 https:// 才自动变成链接，不然 readme.md 这样的文件名也会变
      shouldAutoLink: (url) => /^https?:\/\//i.test(url),
      HTMLAttributes: { target: "_blank", rel: "noopener noreferrer nofollow", class: null },
    },
  }),
  ParagraphNote,
  TaskList,
  DocumentTask,
  // 一列最窄 80，放不下时表格自己横着滚动
  TableKit.configure({ table: { cellMinWidth: 80 } }),
  Image.configure({ allowBase64: true }),
  // 去填链接地址、去查找栏时，选中的字还标着
  Selection,
  Placeholder.configure({ placeholder: "写点什么" }),
  Find,
];

/** 正文的样子。段和段之间 16，照设计稿 */
export const documentLook = cx(
  "text-ui-md leading-ui-relaxed break-words text-ui-text-primary outline-none [&_*+:is(p,h1,h2,h3,ul,ol,li,blockquote,pre,hr,img,.tableWrapper)]:mt-4",
  "[&_h1]:text-ui-4xl [&_h1]:font-bold [&_h2]:text-ui-xl [&_h3]:text-ui-lg [&_:is(h1,h2,h3)]:leading-ui-tight [&_:is(h2,h3)]:font-semibold",
  "[&_[data-note]]:text-ui-sm [&_[data-note]]:leading-ui-normal [&_[data-note]]:text-ui-text-secondary",
  "[&_li]:relative [&_ul:not([data-type])>li]:pl-6.5 [&_ul:not([data-type])>li]:before:absolute [&_ul:not([data-type])>li]:before:left-0 [&_ul:not([data-type])>li]:before:text-ui-text-secondary [&_ul:not([data-type])>li]:before:content-['•']",
  "[&_ol]:list-decimal [&_ol]:pl-6 [&_ol>li]:marker:text-ui-text-secondary",
  "[&_blockquote]:border-l-2 [&_blockquote]:border-ui-border-default [&_blockquote]:pl-4 [&_blockquote]:text-ui-text-secondary",
  "[&_code]:font-ui-mono [&_code]:text-ui-sm [&_:not(pre)>code]:rounded-ui-sm [&_:not(pre)>code]:bg-ui-bg-sunken [&_:not(pre)>code]:px-1",
  "[&_pre]:overflow-x-auto [&_pre]:rounded-ui-md [&_pre]:bg-ui-bg-sunken [&_pre]:p-3",
  "[&_hr]:border-ui-border-default",
  "[&_a]:text-ui-brand-text [&_a]:underline [&_a]:underline-offset-4",
  "[&_img]:block [&_img]:w-full [&_img]:rounded-ui-lg [&_img]:object-cover",
  "[&_img.ProseMirror-selectednode]:outline-2 [&_img.ProseMirror-selectednode]:outline-offset-2 [&_img.ProseMirror-selectednode]:outline-ui-border-selected",
  "[&_.tableWrapper]:overflow-x-auto [&_table]:w-full [&_table]:table-fixed [&_table]:border-collapse [&_:is(td,th)]:relative [&_:is(td,th)]:border [&_:is(td,th)]:border-ui-border-default [&_:is(td,th)]:px-3 [&_:is(td,th)]:py-2 [&_:is(td,th)]:text-left [&_:is(td,th)]:align-top [&_th]:bg-ui-bg-page [&_th]:font-medium [&_.selectedCell]:bg-ui-brand-muted",
  "[&_.is-editor-empty]:before:pointer-events-none [&_.is-editor-empty]:before:float-left [&_.is-editor-empty]:before:h-0 [&_.is-editor-empty]:before:text-ui-text-tertiary [&_.is-editor-empty]:before:content-[attr(data-placeholder)]",
  "[&_.selection]:bg-ui-brand-muted",
  // 找到的都标出来，停着的那一处用实底
  "[&_[data-match]]:rounded-ui-sm [&_[data-match]]:py-0.5 [&_[data-match='']]:bg-ui-warning-muted [&_[data-match=current]]:bg-ui-warning-solid [&_[data-match=current]]:text-ui-warning-on-solid forced-colors:[&_[data-match]]:underline forced-colors:[&_[data-match=current]]:outline-2",
);

/**
 * 把填的链接补成完整的地址，不能用的是 null。
 * example.com 补上 https://，邮箱补上 mailto:；只让用网页和邮箱，javascript: 这类不行
 */
export function linkAddress(text: string): string | null {
  // 全角的网址换成半角，只换到第一个斜杠为止
  const address = text.trim().replace(/^[^/?#]+/, (head) => head.normalize("NFKC"));
  if (address === "" || /\s/.test(address)) return null;
  if (/^(?:https?:\/\/[^/]|mailto:.)/i.test(address)) return address;
  if (/^[^@:/]+@[^@:/]+\.[^@:/]+$/.test(address)) return `mailto:${address}`;
  if (/^(?:[^\s:/?#@]+\.)+[^\s:/?#@.]{2,}(?::\d+)?(?:[/?#]|$)/.test(address))
    return `https://${address}`;
  return null;
}

const escaped = (text: string) =>
  text.replace(/[&<>]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[char] ?? char);

/** 导出成能单独打开的网页 */
export const toWebPage = (name: string, content: DocumentContent) =>
  `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>${escaped(name)}</title><body>${generateHTML(content, documentFormats())}</body></html>`;
