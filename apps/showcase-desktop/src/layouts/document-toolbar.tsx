import { type Editor, useEditorState } from "@tiptap/react";
import {
  Bold,
  Code,
  Image,
  Italic,
  Link,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Table,
  Underline,
  Undo2,
} from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { MenuDivider, MenuItem } from "@ui/desktop/dropdown-menu";
import type { IconComponent } from "@ui/desktop/lib";
import { SelectField } from "@ui/desktop/select-field";
import { FloatingBar } from "@ui/desktop/floating-bar";
import type { ToolAnchor } from "@ui/desktop/toolbar";
import { commandOf, type PaletteEntry } from "./commands";
import {
  PARAGRAPH_STYLES,
  type ParagraphStyle,
  paragraphStyleOf,
  setParagraphStyle,
} from "./document-format";

/** 正文能做的一件事。工具条、“更多”和命令面板用同一份 */
type Edit<Key extends string = string> = {
  key: Key;
  icon: IconComponent;
  label: string;
  shortcut?: string;
  /** 命令面板里的叫法。单独写“图片”看不出要做什么 */
  name?: string;
  /** 用拼音搜 */
  spelled: string;
  run: (editor: Editor) => void;
};
const from = (editor: Editor) => editor.chain().focus();

const MARKS = [
  {
    key: "bold",
    icon: Bold,
    label: "粗体",
    shortcut: "mod+b",
    spelled: "cuti ct",
    run: (editor) => from(editor).toggleBold().run(),
  },
  {
    key: "italic",
    icon: Italic,
    label: "斜体",
    shortcut: "mod+i",
    spelled: "xieti xt",
    run: (editor) => from(editor).toggleItalic().run(),
  },
  {
    key: "underline",
    icon: Underline,
    label: "下划线",
    shortcut: "mod+u",
    spelled: "xiahuaxian xhx",
    run: (editor) => from(editor).toggleUnderline().run(),
  },
  {
    key: "strike",
    icon: Strikethrough,
    label: "删除线",
    shortcut: "mod+shift+x",
    spelled: "shanchuxian scx",
    run: (editor) => from(editor).toggleStrike().run(),
  },
] as const satisfies readonly Edit[];

const LISTS = [
  {
    key: "bullet",
    icon: List,
    label: "无序列表",
    shortcut: "mod+shift+8",
    spelled: "wuxuliebiao wxlb",
    run: (editor) => from(editor).toggleBulletList().run(),
  },
  {
    key: "ordered",
    icon: ListOrdered,
    label: "有序列表",
    shortcut: "mod+shift+7",
    spelled: "youxuliebiao yxlb",
    run: (editor) => from(editor).toggleOrderedList().run(),
  },
  {
    key: "todo",
    icon: ListChecks,
    label: "待办列表",
    shortcut: "mod+shift+9",
    spelled: "daibanliebiao dblb",
    run: (editor) => from(editor).toggleTaskList().run(),
  },
] as const satisfies readonly Edit[];

const TABLE: Edit = {
  key: "table",
  icon: Table,
  label: "表格",
  name: "插入表格",
  spelled: "charubiaoge crbg biaoge",
  run: (editor) => from(editor).insertTable({ rows: 3, cols: 3 }).run(),
};

/** 不常用的几样，在工具条的“更多”里 */
const BLOCKS: readonly Edit[] = [
  {
    key: "quote",
    icon: Quote,
    label: "引用",
    spelled: "yinyong yy",
    run: (editor) => from(editor).toggleBlockquote().run(),
  },
  {
    key: "code",
    icon: Code,
    label: "代码块",
    spelled: "daimakuai dmk",
    run: (editor) => from(editor).toggleCodeBlock().run(),
  },
  {
    key: "rule",
    icon: Minus,
    label: "分隔线",
    name: "插入分隔线",
    spelled: "charufengexian crfgx fengexian",
    run: (editor) => from(editor).setHorizontalRule().run(),
  },
  {
    key: "clear",
    icon: RemoveFormatting,
    label: "清除格式",
    spelled: "qingchugeshi qcgs",
    run: (editor) => from(editor).unsetAllMarks().clearNodes().run(),
  },
];

type TableEdit = Omit<Edit, "icon"> & { danger?: boolean };
/** 光标在表格里时，增减行列 */
const TABLE_EDITS: readonly (readonly TableEdit[])[] = [
  [
    {
      key: "row-above",
      label: "在上面加一行",
      spelled: "zaishangmianjiayihang zsmjyh",
      run: (editor) => from(editor).addRowBefore().run(),
    },
    {
      key: "row-below",
      label: "在下面加一行",
      spelled: "zaixiamianjiayihang zxmjyh",
      run: (editor) => from(editor).addRowAfter().run(),
    },
    {
      key: "column-left",
      label: "在左边加一列",
      spelled: "zaizuobianjiayilie zzbjyl",
      run: (editor) => from(editor).addColumnBefore().run(),
    },
    {
      key: "column-right",
      label: "在右边加一列",
      spelled: "zaiyoubianjiayilie zybjyl",
      run: (editor) => from(editor).addColumnAfter().run(),
    },
  ],
  [
    {
      key: "row-delete",
      label: "删除这一行",
      spelled: "shanchuzheyihang sczyh",
      run: (editor) => from(editor).deleteRow().run(),
    },
    {
      key: "column-delete",
      label: "删除这一列",
      spelled: "shanchuzheyilie sczyl",
      run: (editor) => from(editor).deleteColumn().run(),
    },
    {
      key: "table-delete",
      label: "删除表格",
      spelled: "shanchubiaoge scbg",
      danger: true,
      run: (editor) => from(editor).deleteTable().run(),
    },
  ],
];

const STYLES_SPELLED: Record<ParagraphStyle, string> = {
  text: "zhengwen zw",
  1: "biaoti1 bt1",
  2: "biaoti2 bt2",
  3: "biaoti3 bt3",
  note: "shuoming sm",
};

/** 命令面板里搜得到的，和工具条做的是同一件事。inTable 是光标在表格里 */
export const documentEntries = (
  editor: Editor,
  { inTable, onLink, onImage }: { inTable: boolean; onLink: () => void; onImage: () => void },
): readonly PaletteEntry[] => [
  ...PARAGRAPH_STYLES.map(({ value, label }) => ({
    key: `style-${value}`,
    label: `换成${label}`,
    keywords: STYLES_SPELLED[value],
    onSelect: () => setParagraphStyle(editor, value),
  })),
  ...[...MARKS, ...LISTS].map((edit) => entryOf(edit, editor)),
  { key: "link", label: "插入链接", icon: Link, keywords: "charulianjie crlj", onSelect: onLink },
  { key: "image", label: "插入图片", icon: Image, keywords: "charutupian crtp", onSelect: onImage },
  ...(inTable ? TABLE_EDITS.flat() : [TABLE]).map((edit) => entryOf(edit, editor)),
  ...BLOCKS.map((edit) => entryOf(edit, editor)),
];
const entryOf = (
  { key, label, name = label, icon, shortcut, spelled, run }: Omit<Edit, "icon"> & Partial<Edit>,
  editor: Editor,
): PaletteEntry => ({
  key,
  label: name,
  icon,
  shortcut,
  keywords: spelled,
  onSelect: () => run(editor),
});

/** 光标现在停在哪些格式里 */
const read = (editor: Editor) => ({
  style: paragraphStyleOf(editor),
  bold: editor.isActive("bold"),
  italic: editor.isActive("italic"),
  underline: editor.isActive("underline"),
  strike: editor.isActive("strike"),
  bullet: editor.isActive("bulletList"),
  ordered: editor.isActive("orderedList"),
  todo: editor.isActive("taskList"),
  link: editor.isActive("link"),
  table: editor.isActive("table"),
  undo: editor.can().undo(),
  redo: editor.can().redo(),
});

/** 悬浮在纸面下方的编辑工具条，按光标所在的地方亮起。用鼠标点它，光标还留在正文里 */
export function DocumentToolbar({
  editor,
  faded,
  more,
  onLink,
  onImage,
}: {
  editor: Editor;
  /** 停下来几秒了，变淡 */
  faded: boolean;
  /** “更多”里另外还有的，例如分屏 */
  more?: ReactNode;
  onLink: (from: ToolAnchor) => void;
  onImage: () => void;
}) {
  const now = useEditorState({ editor, selector: ({ editor: latest }) => read(latest) });
  const tool = ({ key, icon, label, shortcut, run }: Edit<keyof typeof now>) => ({
    key,
    icon,
    label,
    shortcut,
    selected: now[key] === true,
    onSelect: () => run(editor),
  });
  return (
    <FloatingBar
      label="编辑工具"
      faded={faded}
      className="absolute inset-x-3 bottom-3"
      groups={[
        {
          key: "history",
          tools: [
            {
              key: "undo",
              icon: Undo2,
              label: "撤销",
              shortcut: commandOf("undo").shortcut,
              disabled: !now.undo,
              onSelect: () => from(editor).undo().run(),
            },
            {
              key: "redo",
              icon: Redo2,
              label: "重做",
              shortcut: commandOf("redo").shortcut,
              disabled: !now.redo,
              onSelect: () => from(editor).redo().run(),
            },
          ],
        },
        {
          key: "style",
          content: (
            <SelectField
              label="段落样式"
              labelHidden
              options={PARAGRAPH_STYLES}
              value={now.style}
              onValueChange={(style) => {
                setParagraphStyle(editor, style);
                // 选项收起时焦点先回到选择框，再回正文
                setTimeout(() => editor.isDestroyed || editor.commands.focus());
              }}
              className="w-28"
            />
          ),
        },
        { key: "marks", tools: MARKS.map(tool) },
        { key: "lists", tools: LISTS.map(tool) },
        {
          key: "insert",
          tools: [
            { key: "link", icon: Link, label: "链接", selected: now.link, onSelect: onLink },
            { key: "image", icon: Image, label: "图片", onSelect: onImage },
            {
              key: TABLE.key,
              icon: TABLE.icon,
              label: TABLE.label,
              selected: now.table,
              // 光标在表格里时换成菜单
              ...(now.table
                ? { menu: <TableItems editor={editor} /> }
                : { onSelect: () => TABLE.run(editor) }),
            },
          ],
        },
      ]}
      more={
        <>
          {BLOCKS.map(({ key, icon, label, run }) => (
            <MenuItem key={key} icon={icon} onSelect={() => run(editor)}>
              {label}
            </MenuItem>
          ))}
          {more && <MenuDivider />}
          {more}
        </>
      }
    />
  );
}

/** 表格里增减行列 */
const TableItems = ({ editor }: { editor: Editor }) =>
  TABLE_EDITS.map((edits, index) => (
    <Fragment key={index}>
      {index > 0 && <MenuDivider />}
      {edits.map(({ key, label, danger, run }) => (
        <MenuItem key={key} danger={danger} onSelect={() => run(editor)}>
          {label}
        </MenuItem>
      ))}
    </Fragment>
  ));
