"use client";

import { Popover } from "@base-ui/react/popover";
import { Toolbar } from "@base-ui/react/toolbar";
import { type Editor, useEditorState } from "@tiptap/react";
import {
  Bold,
  ChevronDown,
  Code,
  Image,
  Italic,
  Link,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Table,
  Undo2,
} from "lucide-react";
import { type ComponentProps, useId, useRef, useState } from "react";
import { Button } from "../basic/button.tsx";
import { DropdownMenu, MenuChoices, MenuDivider, MenuItem } from "../navigation/dropdown-menu.tsx";
import { IconButton, type IconButtonProps } from "../basic/icon-button.tsx";
import { cx, focusInner, isComposing, layer, layerHover } from "../common/lib.ts";
import { PopoverTitle } from "../feedback/popover.tsx";
import { PopoverPanel } from "./popover-panel.tsx";
import { linkAddress } from "./rich-text-format.ts";
import { TABLE } from "./rich-text-slash.tsx";
import { TextField } from "../form/text-field.tsx";

const STYLES = [
  { value: "0", label: "正文" },
  { value: "1", label: "标题 1" },
  { value: "2", label: "标题 2" },
  { value: "3", label: "标题 3" },
] as const;
type Style = (typeof STYLES)[number]["value"];

/** 光标现在停在哪些格式里 */
const read = (editor: Editor) => ({
  style: editor.isActive("codeBlock")
    ? undefined
    : (String(editor.getAttributes("heading")["level"] ?? 0) as Style),
  bold: editor.isActive("bold"),
  italic: editor.isActive("italic"),
  strike: editor.isActive("strike"),
  bulletList: editor.isActive("bulletList"),
  orderedList: editor.isActive("orderedList"),
  blockquote: editor.isActive("blockquote"),
  code: editor.isActive("code") || editor.isActive("codeBlock"),
  link: editor.isActive("link"),
  table: editor.isActive("table"),
  undo: editor.can().undo(),
  redo: editor.can().redo(),
});
type Look = ReturnType<typeof read>;

const NOTHING: Look = {
  style: "0",
  bold: false,
  italic: false,
  strike: false,
  bulletList: false,
  orderedList: false,
  blockquote: false,
  code: false,
  link: false,
  table: false,
  undo: false,
  redo: false,
};

/** 选了一行里的几个字，是行内的代码；没有选，或者选了整段，换成代码块 */
function toggleCode(editor: Editor) {
  const { $from, $to, empty } = editor.state.selection;
  const part =
    !empty &&
    $from.sameParent($to) &&
    ($from.parentOffset > 0 || $to.parentOffset < $to.parent.content.size);
  const chain = editor.chain().focus();
  if (!editor.isActive("codeBlock") && (part || editor.isActive("code"))) chain.toggleCode().run();
  else chain.toggleCodeBlock().run();
}

export type RichTextToolbarProps = {
  /** 还没准备好时是 null，这时先画出来，点不动 */
  editor: Editor | null;
  disabled: boolean;
  /** 不传就没有图片按钮 */
  onImage?: (editor: Editor) => void;
};

/**
 * 富文本的工具栏。整条只停一次 Tab，方向键移动；窄的时候横着滚动，停到哪个就滚到哪个。
 * 点完焦点回到编辑区，接着写
 */
export function RichTextToolbar({ editor, disabled, onImage }: RichTextToolbarProps) {
  const shown = useEditorState({ editor, selector: ({ editor: now }) => now && read(now) });
  // 刚准备好时，要等第一次操作才会通知过来，这之前自己读
  const look = shown ?? (editor ? read(editor) : NOTHING);
  const run = (action: (editor: Editor) => void) => () => {
    if (editor) action(editor);
  };
  const style = STYLES.find(({ value }) => value === look.style);
  return (
    <Toolbar.Root
      aria-label="格式"
      disabled={disabled || !editor}
      // 禁用时整条都停不到，和别的禁用的控件一样
      inert={disabled || !editor}
      // 点工具栏时，编辑区里选中的字不丢。弹出来的链接框里按鼠标也会传到这里，那里要能选字，不拦
      onMouseDown={(event) => {
        if (event.target instanceof Node && event.currentTarget.contains(event.target))
          event.preventDefault();
      }}
      className="relative flex h-10 shrink-0 items-center gap-1 overflow-x-auto px-2 [scrollbar-width:none]"
    >
      <DropdownMenu
        width="sm"
        trigger={
          <Toolbar.Button
            className={cx(
              "flex h-6 shrink-0 items-center gap-1 rounded-ui-md px-2 text-ui-xs font-ui-medium whitespace-nowrap",
              focusInner,
              disabled ? "text-ui-text-disabled" : cx("text-ui-text-primary", layer, layerHover),
            )}
          >
            <span className="sr-only">段落样式：</span>
            {style?.label ?? "代码"}
            <ChevronDown
              size={14}
              className={cx("shrink-0", !disabled && "text-ui-text-secondary")}
            />
          </Toolbar.Button>
        }
      >
        <MenuChoices
          options={STYLES}
          value={look.style}
          onValueChange={(next) => {
            const chain = editor?.chain().focus();
            const level = Number(next);
            if (level === 1 || level === 2 || level === 3) chain?.setHeading({ level }).run();
            else chain?.setParagraph().run();
          }}
        />
      </DropdownMenu>
      <Line />
      <Tool
        icon={Bold}
        label="加粗"
        shortcut="mod+b"
        selected={look.bold}
        onClick={run((now) => now.chain().focus().toggleBold().run())}
      />
      <Tool
        icon={Italic}
        label="斜体"
        shortcut="mod+i"
        selected={look.italic}
        onClick={run((now) => now.chain().focus().toggleItalic().run())}
      />
      <Tool
        icon={Strikethrough}
        label="删除线"
        shortcut="mod+shift+s"
        selected={look.strike}
        onClick={run((now) => now.chain().focus().toggleStrike().run())}
      />
      <Line />
      <Tool
        icon={List}
        label="无序列表"
        shortcut="mod+shift+8"
        selected={look.bulletList}
        onClick={run((now) => now.chain().focus().toggleBulletList().run())}
      />
      <Tool
        icon={ListOrdered}
        label="有序列表"
        shortcut="mod+shift+7"
        selected={look.orderedList}
        onClick={run((now) => now.chain().focus().toggleOrderedList().run())}
      />
      <Tool
        icon={Quote}
        label="引用"
        shortcut="mod+shift+b"
        selected={look.blockquote}
        onClick={run((now) => now.chain().focus().toggleBlockquote().run())}
      />
      <Tool icon={Code} label="代码" selected={look.code} onClick={run(toggleCode)} />
      <Line />
      <LinkTool editor={editor} selected={look.link} />
      {onImage && <Tool icon={Image} label="图片" onClick={run(onImage)} />}
      {look.table ? (
        <TableMenu editor={editor} />
      ) : (
        <Tool
          icon={Table}
          label="表格"
          onClick={run((now) => now.chain().focus().insertTable(TABLE).run())}
        />
      )}
      <Tool
        icon={Undo2}
        label="撤销"
        shortcut="mod+z"
        disabled={!look.undo}
        onClick={run((now) => now.chain().focus().undo().run())}
        className="ml-auto"
      />
      <Tool
        icon={Redo2}
        label="重做"
        shortcut="mod+shift+z"
        disabled={!look.redo}
        onClick={run((now) => now.chain().focus().redo().run())}
      />
    </Toolbar.Root>
  );
}

const Line = () => (
  <Toolbar.Separator className="h-4 w-px shrink-0 bg-ui-border-default forced-colors:bg-[CanvasText]" />
);

/** 工具栏里的一个按钮 */
function Tool({
  icon,
  label,
  shortcut,
  selected,
  className,
  ...rest
}: Omit<ComponentProps<typeof Toolbar.Button>, "className"> &
  Pick<IconButtonProps, "icon" | "label" | "shortcut" | "selected" | "className">) {
  return (
    <Toolbar.Button
      {...rest}
      render={
        <IconButton
          icon={icon}
          label={label}
          shortcut={shortcut}
          selected={selected}
          size="sm"
          // 没有能撤销的时，方向键还是能停到
          focusableWhenDisabled
          className={className}
        />
      }
    />
  );
}

/** 填链接地址。没有选中文字时，把地址本身写进去 */
function LinkTool({ editor, selected }: { editor: Editor | null; selected: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const hint = useId();
  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState("");
  const [wrong, setWrong] = useState(false);
  /** 做完了回到编辑区；取消的回到按钮上 */
  const done = useRef(false);

  const close = () => {
    done.current = true;
    setOpen(false);
  };
  const apply = () => {
    if (!editor || !open) return;
    const href = linkAddress(address);
    if (!href) {
      setWrong(true);
      input.current?.focus();
      return;
    }
    const chain = editor.chain().extendMarkRange("link");
    if (editor.state.selection.empty && !selected)
      chain.insertContent({
        type: "text",
        text: address.trim(),
        marks: [{ type: "link", attrs: { href } }],
      });
    else chain.setLink({ href });
    chain.run();
    close();
  };
  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        done.current = false;
        setOpen(next);
        if (!next) return;
        setAddress(String(editor?.getAttributes("link")["href"] ?? ""));
        setWrong(false);
      }}
    >
      <Popover.Trigger render={<Tool icon={Link} label="链接" selected={selected} />} />
      <PopoverPanel
        align="start"
        initialFocus={input}
        finalFocus={() => (done.current && editor?.view.dom) || true}
        className="w-70 gap-3 overflow-y-auto p-4"
      >
        <PopoverTitle>链接</PopoverTitle>
        <div className="flex flex-col gap-1">
          <TextField
            ref={input}
            aria-label="链接地址"
            aria-describedby={wrong ? hint : undefined}
            placeholder="https://example.com"
            inputMode="url"
            autoComplete="off"
            value={address}
            error={wrong}
            onValueChange={(next) => {
              setAddress(next);
              setWrong(false);
            }}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || isComposing(event)) return;
              event.preventDefault();
              apply();
            }}
          />
          {wrong && (
            <p id={hint} role="alert" className="text-ui-xs text-ui-error-text">
              请输入网址、邮箱，或以 / 开头的站内地址
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2">
          {selected && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                editor?.chain().extendMarkRange("link").unsetLink().run();
                close();
              }}
            >
              移除链接
            </Button>
          )}
          <Button size="sm" onClick={apply}>
            确定
          </Button>
        </div>
      </PopoverPanel>
    </Popover.Root>
  );
}

/** 光标在表格里时，表格按钮换成菜单 */
function TableMenu({ editor }: { editor: Editor | null }) {
  const chain = () => editor?.chain().focus();
  return (
    <DropdownMenu trigger={<Tool icon={Table} label="表格" selected />}>
      <MenuItem onSelect={() => chain()?.addRowBefore().run()}>在上方插入一行</MenuItem>
      <MenuItem onSelect={() => chain()?.addRowAfter().run()}>在下方插入一行</MenuItem>
      <MenuItem onSelect={() => chain()?.addColumnBefore().run()}>在左侧插入一列</MenuItem>
      <MenuItem onSelect={() => chain()?.addColumnAfter().run()}>在右侧插入一列</MenuItem>
      <MenuDivider />
      <MenuItem onSelect={() => chain()?.deleteRow().run()}>删除这一行</MenuItem>
      <MenuItem onSelect={() => chain()?.deleteColumn().run()}>删除这一列</MenuItem>
      <MenuItem danger onSelect={() => chain()?.deleteTable().run()}>
        删除表格
      </MenuItem>
    </DropdownMenu>
  );
}
