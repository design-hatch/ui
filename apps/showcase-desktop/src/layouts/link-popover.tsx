import type { Editor } from "@tiptap/react";
import { useState } from "react";
import { ActionRow } from "@ui/desktop/action-row";
import { Button } from "@ui/desktop/button";
import { Popover } from "@ui/desktop/popover";
import { TextField } from "@ui/desktop/text-field";
import type { ToolAnchor } from "@ui/desktop/toolbar";
import { linkAddress } from "./document-format";

/** 给选中的字加链接、改链接。没有选中字时，把地址本身写进去 */
export function LinkPopover({
  editor,
  anchor,
  onClose,
}: {
  editor: Editor;
  /** 贴着哪个按钮，null 就是关着 */
  anchor: ToolAnchor | null;
  onClose: () => void;
}) {
  return (
    <Popover
      title="链接"
      anchor={anchor}
      side="top"
      sideOffset={8}
      open={anchor !== null}
      onOpenChange={(open) => !open && onClose()}
      finalFocus={() => editor.view.dom}
    >
      <LinkForm editor={editor} onClose={onClose} />
    </Popover>
  );
}

function LinkForm({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const [before] = useState(() => String(editor.getAttributes("link")["href"] ?? ""));
  const [text, setText] = useState(before);
  const [wrong, setWrong] = useState(false);
  const save = () => {
    const href = linkAddress(text);
    if (!href) return setWrong(true);
    // 不在链接里时不往外扩，紧挨着的前一个链接会被一起换掉
    if (editor.state.selection.empty && !before)
      editor
        .chain()
        .insertContent({
          type: "text",
          text: text.trim(),
          marks: [{ type: "link", attrs: { href } }],
        })
        .run();
    else editor.chain().extendMarkRange("link").setLink({ href }).run();
    onClose();
  };
  return (
    <form
      className="flex w-70 max-w-full flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        save();
      }}
    >
      <TextField
        label="地址"
        placeholder="例如 example.com"
        value={text}
        onValueChange={(next) => {
          setText(next);
          setWrong(false);
        }}
        error={wrong ? "写网页或邮箱地址" : undefined}
      />
      <ActionRow
        primary={<Button type="submit">{before ? "更新" : "添加"}</Button>}
        other={
          before && (
            <Button
              variant="ghost"
              onClick={() => {
                editor.chain().extendMarkRange("link").unsetLink().run();
                onClose();
              }}
            >
              去掉链接
            </Button>
          )
        }
      />
    </form>
  );
}
