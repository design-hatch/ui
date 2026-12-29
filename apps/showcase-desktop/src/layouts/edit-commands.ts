import { useEffect, useState } from "react";
import { usePopupContainer } from "@/components/ui/platform";
import { toast } from "@/components/ui/toast";
import { type Actions, useCommands } from "./commands";

type Field = HTMLInputElement | HTMLTextAreaElement;

/** 能写字的 <input> 有这几种，复选、滑块这些也是 <input> */
const TEXT = ["text", "search", "url", "tel", "email", "password", "number"];
const isField = (element: Element | null): element is Field =>
  element instanceof HTMLTextAreaElement ||
  (element instanceof HTMLInputElement && TEXT.includes(element.type));

/** 焦点到了菜单上，还算在刚才那个框里 */
const MENU = "[role=menubar], [role=menu]";

/** 这个框里现在能做什么。打开菜单以后就问不到了，所以光标还在里面时就看好 */
function lookAt(field: Field) {
  const { value, readOnly, type, selectionStart, selectionEnd } = field;
  // 邮箱、数字这几种不告诉选中了哪里，当作选中了
  const copy = type !== "password" && (selectionStart === null || selectionStart !== selectionEnd);
  return {
    undo: !readOnly && document.queryCommandEnabled("undo"),
    redo: !readOnly && document.queryCommandEnabled("redo"),
    cut: copy && !readOnly,
    copy,
    paste: !readOnly,
    "select-all": value !== "",
  };
}
type Able = ReturnType<typeof lookAt>;
const EDITS = ["undo", "redo", "cut", "copy", "paste", "select-all"] as const;
type Edit = (typeof EDITS)[number];

/** 先让光标回到框里，菜单里点的才作用在它上面。走浏览器自己的命令，之后还能撤销 */
async function edit(field: Field, what: Edit) {
  let text: string | undefined;
  if (what === "paste") {
    try {
      text = await navigator.clipboard.readText();
    } catch {
      return toast.text("读不到剪贴板，请用快捷键粘贴");
    }
  }
  field.focus();
  if (what === "select-all") field.select();
  else document.execCommand(what === "paste" ? "insertText" : what, false, text);
}

/**
 * “编辑”菜单里的撤销、复制、全选这几条，光标在单行、多行输入框里时作用在它上面，不是列表。
 * 富文本自己登记
 */
export function useEditCommands() {
  const container = usePopupContainer();
  const [now, setNow] = useState<{ field: Field; able: Able } | null>(null);

  useEffect(() => {
    const look = () => {
      // 切到别的应用、点开了窗口外面的菜单栏：回来还在这个框里
      if (!document.hasFocus()) return;
      const { activeElement } = document;
      if (isField(activeElement) && container?.current?.contains(activeElement)) {
        const able = lookAt(activeElement);
        return setNow((last) =>
          last?.field === activeElement && EDITS.every((what) => last.able[what] === able[what])
            ? last
            : { field: activeElement, able },
        );
      }
      if (!activeElement?.closest(MENU)) setNow(null);
    };
    // 离开时焦点还没落到新的地方，等一拍
    const later = () => setTimeout(look);
    look();
    document.addEventListener("focusin", look);
    document.addEventListener("focusout", later);
    document.addEventListener("selectionchange", look);
    document.addEventListener("input", look);
    return () => {
      document.removeEventListener("focusin", look);
      document.removeEventListener("focusout", later);
      document.removeEventListener("selectionchange", look);
      document.removeEventListener("input", look);
    };
  }, [container]);

  const actions: Actions = {};
  if (now)
    for (const what of EDITS)
      actions[what] = {
        inField: true,
        disabled: !now.able[what],
        run: () => void edit(now.field, what),
      };
  useCommands(actions, true);
}
