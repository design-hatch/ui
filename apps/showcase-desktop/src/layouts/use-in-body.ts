import type { Editor } from "@tiptap/react";
import { useEffect, useState } from "react";
import { toast } from "@/components/ui/toast";
import type { Actions } from "./commands";

/** 焦点到了菜单上，还算在正文里 */
const MENU = "[role=menubar], [role=menu]";

/** 光标是不是在正文里 */
export function useInBody(editor: Editor | null): boolean {
  const [inside, setInside] = useState(false);
  useEffect(() => {
    if (!editor) return;
    const look = () => {
      // 切到别的应用、点开了窗口外面的菜单栏：回来还在正文里
      if (!document.hasFocus()) return;
      const { activeElement } = document;
      if (editor.isDestroyed) setInside(false);
      else if (editor.view.dom.contains(activeElement)) setInside(true);
      else if (!activeElement?.closest(MENU)) setInside(false);
    };
    // 离开时焦点还没落到新的地方，等一拍
    const later = () => setTimeout(look);
    look();
    document.addEventListener("focusin", look);
    document.addEventListener("focusout", later);
    return () => {
      document.removeEventListener("focusin", look);
      document.removeEventListener("focusout", later);
    };
  }, [editor]);
  return inside;
}

async function paste(editor: Editor) {
  let text: string;
  try {
    text = await navigator.clipboard.readText();
  } catch {
    toast.text("读不到剪贴板，请用快捷键粘贴");
    return;
  }
  if (editor.isDestroyed) return;
  editor.view.focus();
  editor.view.pasteText(text);
}

/** 走浏览器自己的命令，格式也一起复制 */
const native = (editor: Editor, what: "cut" | "copy") => () => {
  editor.view.focus();
  document.execCommand(what);
};

/** “编辑”菜单里的六条作用在正文上时怎么做 */
export const bodyActions = (
  editor: Editor,
  { undo, redo, selected }: { undo: boolean; redo: boolean; selected: boolean },
): Actions => ({
  undo: { inField: true, disabled: !undo, run: () => editor.chain().focus().undo().run() },
  redo: { inField: true, disabled: !redo, run: () => editor.chain().focus().redo().run() },
  cut: { inField: true, disabled: !selected, run: native(editor, "cut") },
  copy: { inField: true, disabled: !selected, run: native(editor, "copy") },
  paste: { inField: true, run: () => void paste(editor) },
  "select-all": { inField: true, run: () => editor.chain().focus().selectAll().run() },
});
