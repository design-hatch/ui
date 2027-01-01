import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

export type PanelFooterProps = {
  count: number;
  /** 选的都不能去掉时是 false */
  canClear: boolean;
  onClear: () => void;
  onDone: () => void;
  /** 点“确定”才生效时传，键盘也能停到两个按钮上 */
  confirm?: boolean;
};

/**
 * 能多选的面板底部：选了几项、清空、确定。按钮不抢搜索框的焦点。
 * 勾选马上生效的，“确定”只是把面板收起来，用键盘时按 Esc 也一样，所以不占 Tab
 */
export function PanelFooter({
  count,
  canClear,
  onClear,
  onDone,
  confirm = false,
}: PanelFooterProps): ReactNode {
  const tabIndex = confirm ? 0 : -1;
  return (
    <div
      onMouseDown={(event) => event.preventDefault()}
      // 焦点在按钮上时，回车、空格和字母归按钮，不去动上面的选项
      onKeyDown={(event) => {
        if (event.key !== "Escape" && event.key !== "Tab") event.stopPropagation();
      }}
      className="flex items-center justify-between gap-2 pt-2 pr-1 pb-1 pl-2"
    >
      <span role="status" className="text-ui-xs text-ui-text-secondary">
        已选 {count} 项
      </span>
      <span className="flex gap-1">
        <Button
          variant="ghost"
          size="sm"
          tabIndex={tabIndex}
          disabled={!canClear}
          onClick={({ currentTarget }) => {
            // 清空以后它就不能点了，焦点原来在它上面的，移到“确定”上
            const next = currentTarget.nextElementSibling;
            if (document.activeElement === currentTarget && next instanceof HTMLElement)
              next.focus();
            onClear();
          }}
        >
          清空
        </Button>
        <Button size="sm" tabIndex={tabIndex} onClick={onDone}>
          确定
        </Button>
      </span>
    </div>
  );
}
