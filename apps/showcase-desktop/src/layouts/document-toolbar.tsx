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
import type { ReactNode } from "react";
import { MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import { SelectField } from "@/components/ui/select-field";
import { EditorToolbar, type ToolAnchor } from "@/components/ui/toolbar";
import { commandOf } from "./commands";
import { PARAGRAPH_STYLES, paragraphStyleOf, setParagraphStyle } from "./document-format";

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
  const chain = () => editor.chain().focus();
  return (
    <EditorToolbar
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
              onSelect: () => chain().undo().run(),
            },
            {
              key: "redo",
              icon: Redo2,
              label: "重做",
              shortcut: commandOf("redo").shortcut,
              disabled: !now.redo,
              onSelect: () => chain().redo().run(),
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
        {
          key: "marks",
          tools: [
            {
              key: "bold",
              icon: Bold,
              label: "粗体",
              shortcut: "mod+b",
              selected: now.bold,
              onSelect: () => chain().toggleBold().run(),
            },
            {
              key: "italic",
              icon: Italic,
              label: "斜体",
              shortcut: "mod+i",
              selected: now.italic,
              onSelect: () => chain().toggleItalic().run(),
            },
            {
              key: "underline",
              icon: Underline,
              label: "下划线",
              shortcut: "mod+u",
              selected: now.underline,
              onSelect: () => chain().toggleUnderline().run(),
            },
            {
              key: "strike",
              icon: Strikethrough,
              label: "删除线",
              shortcut: "mod+shift+x",
              selected: now.strike,
              onSelect: () => chain().toggleStrike().run(),
            },
          ],
        },
        {
          key: "lists",
          tools: [
            {
              key: "bullet",
              icon: List,
              label: "无序列表",
              shortcut: "mod+shift+8",
              selected: now.bullet,
              onSelect: () => chain().toggleBulletList().run(),
            },
            {
              key: "ordered",
              icon: ListOrdered,
              label: "有序列表",
              shortcut: "mod+shift+7",
              selected: now.ordered,
              onSelect: () => chain().toggleOrderedList().run(),
            },
            {
              key: "todo",
              icon: ListChecks,
              label: "待办列表",
              shortcut: "mod+shift+9",
              selected: now.todo,
              onSelect: () => chain().toggleTaskList().run(),
            },
          ],
        },
        {
          key: "insert",
          tools: [
            { key: "link", icon: Link, label: "链接", selected: now.link, onSelect: onLink },
            { key: "image", icon: Image, label: "图片", onSelect: onImage },
            {
              key: "table",
              icon: Table,
              label: "表格",
              selected: now.table,
              // 光标在表格里时换成菜单
              ...(now.table
                ? { menu: <TableItems editor={editor} /> }
                : { onSelect: () => chain().insertTable({ rows: 3, cols: 3 }).run() }),
            },
          ],
        },
      ]}
      more={
        <>
          <MenuItem icon={Quote} onSelect={() => chain().toggleBlockquote().run()}>
            引用
          </MenuItem>
          <MenuItem icon={Code} onSelect={() => chain().toggleCodeBlock().run()}>
            代码块
          </MenuItem>
          <MenuItem icon={Minus} onSelect={() => chain().setHorizontalRule().run()}>
            分隔线
          </MenuItem>
          <MenuItem
            icon={RemoveFormatting}
            onSelect={() => chain().unsetAllMarks().clearNodes().run()}
          >
            清除格式
          </MenuItem>
          {more && <MenuDivider />}
          {more}
        </>
      }
    />
  );
}

/** 表格里增减行列 */
function TableItems({ editor }: { editor: Editor }) {
  const chain = () => editor.chain().focus();
  return (
    <>
      <MenuItem onSelect={() => chain().addRowBefore().run()}>在上面加一行</MenuItem>
      <MenuItem onSelect={() => chain().addRowAfter().run()}>在下面加一行</MenuItem>
      <MenuItem onSelect={() => chain().addColumnBefore().run()}>在左边加一列</MenuItem>
      <MenuItem onSelect={() => chain().addColumnAfter().run()}>在右边加一列</MenuItem>
      <MenuDivider />
      <MenuItem onSelect={() => chain().deleteRow().run()}>删除这一行</MenuItem>
      <MenuItem onSelect={() => chain().deleteColumn().run()}>删除这一列</MenuItem>
      <MenuItem danger onSelect={() => chain().deleteTable().run()}>
        删除表格
      </MenuItem>
    </>
  );
}
