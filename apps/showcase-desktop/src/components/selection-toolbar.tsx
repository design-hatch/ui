import { X } from "lucide-react";
import { isComposing } from "@ui/base-web/composing";
import { IconButton } from "@ui/desktop/icon-button";
import { Toolbar, type ToolbarProps } from "@ui/desktop/toolbar";

export type SelectionToolbarProps = Pick<ToolbarProps, "tools" | "actions"> & {
  /** 这一页平时的标题。画面上不出现，读屏还能按标题找到这里 */
  title: string;
  /** 选了多少 */
  count: number;
  /** 点叉、按 Esc 都会来 */
  onClear: () => void;
};

/** 选中 2 项起换掉平时的标题行，原地淡入。取消以后焦点回到选之前的地方。最右边一般是 danger 的“删除” */
export function SelectionToolbar({ title, count, onClear, ...toolbar }: SelectionToolbarProps) {
  return (
    <Toolbar
      {...toolbar}
      leading={
        <IconButton
          icon={X}
          label="取消选择"
          shortcut="escape"
          variant="elevated"
          size="lg"
          onClick={() => onClear()}
        />
      }
      title={
        <>
          <h1 className="sr-only">{title}</h1>
          <span role="status">已选 {count.toLocaleString("en-US")} 项</span>
        </>
      }
      // 键盘停在按钮上时文字提示开着，Esc 会先被它拿去收起提示，所以赶在它前面
      onKeyDownCapture={(event) => {
        const target = event.target as Element;
        // 菜单里的按键也会传到这里，那时 Esc 只收起菜单
        if (!event.currentTarget.contains(target) || target.closest("[data-popup-open]")) return;
        if (event.key !== "Escape" || event.defaultPrevented || isComposing(event)) return;
        event.preventDefault();
        event.stopPropagation();
        onClear();
      }}
      className="transition-opacity duration-ui-fast ease-ui-enter starting:opacity-0"
      classNames={{ title: "truncate text-ui-3xl font-ui-bold text-ui-text-primary" }}
    />
  );
}
