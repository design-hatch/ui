import type { ReactNode } from "react";
import { cx } from "@/components/ui/lib";
import { INSPECTOR, ResizablePane } from "./split-columns";

/**
 * 右边的检查器：打开和收起时宽度滑过去，旁边的内容跟着让；拖宽窄时跟手。
 * 收起以后里面的内容还在，再打开时停在原来的地方
 */
export function InspectorPane({
  shown,
  squeezed,
  children,
}: {
  shown: boolean;
  squeezed: boolean;
  children: ReactNode;
}) {
  return (
    <ResizablePane
      name="inspector"
      label="检查器宽度"
      widths={INSPECTOR}
      side="end"
      fixed={!shown}
      squeezed={squeezed}
    >
      {({ id, width, dragging }) => (
        <div
          id={id}
          style={{ "--pane": `${width}px` } as object}
          className={cx(
            "flex shrink-0",
            // 收起后连同左边 12 的缝一起让出来
            shown ? "w-(--pane)" : "-ml-3 hidden w-0 overflow-clip opacity-0",
            !dragging &&
              "transition-[width,margin,opacity,display,overflow] transition-discrete duration-ui-normal ease-ui-standard motion-reduce:transition-none starting:-ml-3 starting:w-0 starting:opacity-0",
          )}
        >
          {/* 宽度滑动时里面的内容不跟着换行 */}
          <div className="flex w-(--pane) shrink-0">{children}</div>
        </div>
      )}
    </ResizablePane>
  );
}
