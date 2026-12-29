import { type ReactNode, useEffect, useRef, useState } from "react";
import { useFocusReturn } from "@/components/ui/focus-return";
import { cx } from "@/components/ui/lib";
import { CONTENT, INSPECTOR } from "./pane-widths";
import { ResizablePane } from "./split-columns";

/**
 * 右边的检查器：打开和收起时宽度滑过去，旁边的内容跟着让；拖宽窄时跟手，一打开窗口就在的不滑。
 * 收起以后里面的内容还在，再打开时停在原来的地方；焦点在里面时回到进来之前的地方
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
  const box = useRef<HTMLDivElement>(null);
  const leave = useFocusReturn(box, shown);
  /** 第一次已经画出来了，之后的开关才滑 */
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const next = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(next);
  }, []);
  return (
    <ResizablePane
      name="inspector"
      label="检查器宽度"
      widths={INSPECTOR}
      rest={CONTENT}
      side="end"
      fixed={!shown}
      squeezed={squeezed}
    >
      {({ id, width, dragging }) => (
        <div
          ref={box}
          id={id}
          onFocus={leave.onFocus}
          style={{ "--pane": `${width}px` } as object}
          className={cx(
            "flex shrink-0",
            // 收起后连同左边 12 的缝一起让出来
            shown ? "w-(--pane)" : "-ml-3 hidden w-0 overflow-clip opacity-0",
            ready &&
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
