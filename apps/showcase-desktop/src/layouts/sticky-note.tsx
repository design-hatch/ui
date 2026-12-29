import { Pin, PinOff, X } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { cx, dragArea, noDrag, thinScroll } from "@/components/ui/lib";
import { floatingWindow } from "./floating-window";

export type StickyNoteProps = {
  text: string;
  onTextChange: (text: string) => void;
  /** 一直在别的窗口前面 */
  pinned: boolean;
  onPinnedChange: (pinned: boolean) => void;
  onClose: () => void;
};

/** 桌面上的一张便签，直接在上面改，按住标题那一行拖着走。宽 240，高跟着写了几行 */
export function StickyNote({
  text,
  onTextChange,
  pinned,
  onPinnedChange,
  onClose,
}: StickyNoteProps) {
  return (
    <section
      aria-label="便签"
      className={cx(
        "w-60 overflow-clip rounded-ui-xl bg-ui-warning-subtle select-none",
        floatingWindow,
      )}
    >
      <div
        data-tauri-drag-region="deep"
        className={cx("flex h-8 items-center pr-1 pl-3", dragArea)}
      >
        <h2 className="flex-1 text-ui-xs text-ui-text-secondary">便签</h2>
        <IconButton
          icon={pinned ? Pin : PinOff}
          label={pinned ? "取消置顶" : "置顶"}
          size="sm"
          className={noDrag}
          onClick={() => onPinnedChange(!pinned)}
        />
        <IconButton icon={X} label="关闭" size="sm" className={noDrag} onClick={onClose} />
      </div>
      <textarea
        aria-label="便签内容"
        value={text}
        onChange={(event) => onTextChange(event.target.value)}
        placeholder="写点什么…"
        rows={Math.max(3, text.split("\n").length)}
        className={cx(
          // 行高 28，上下各少留 2，看上去和一行一段、隔 4 一样
          "block field-sizing-content max-h-63 min-h-23 w-full resize-none overscroll-contain bg-transparent px-3 pt-0.5 pb-3.5 text-ui-md/7 wrap-anywhere text-ui-text-primary caret-ui-border-focus outline-none select-text placeholder:text-ui-text-tertiary",
          thinScroll,
        )}
      />
    </section>
  );
}
