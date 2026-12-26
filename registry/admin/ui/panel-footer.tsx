import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

/**
 * 能多选的面板底部：选了几项、清空、确定。勾选马上生效，“确定”只是把面板收起来。
 * 按钮不抢搜索框的焦点；用键盘时按 Esc 收起，所以不占 Tab
 */
export function PanelFooter({
  count,
  canClear,
  onClear,
  onDone,
}: {
  count: number;
  /** 选的都不能去掉时是 false */
  canClear: boolean;
  onClear: () => void;
  onDone: () => void;
}): ReactNode {
  return (
    <div
      onMouseDown={(event) => event.preventDefault()}
      className="flex items-center justify-between gap-2 pt-2 pr-1 pb-1 pl-2"
    >
      <span role="status" className="text-ui-xs text-ui-text-secondary">
        已选 {count} 项
      </span>
      <span className="flex gap-1">
        <Button variant="ghost" size="sm" tabIndex={-1} disabled={!canClear} onClick={onClear}>
          清空
        </Button>
        <Button size="sm" tabIndex={-1} onClick={onDone}>
          确定
        </Button>
      </span>
    </div>
  );
}
