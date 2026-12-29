import { type ReactNode, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useFocusKeep } from "@/components/ui/focus-return";
import { cx } from "@/components/ui/lib";
import { useShortcuts } from "@/components/ui/use-shortcut";

export type GuidePage = {
  title: string;
  description: ReactNode;
  /** 左边的插图，只是好看，读屏不念。不写时文字和 children 占满整个窗口 */
  art?: ReactNode;
  /** 说明下面的内容，例如选外观 */
  children?: ReactNode;
};

/**
 * 首次引导：一页说一件事，最多三页，随时能跳过。方向键 ← → 也能翻。
 * 按钮在两个系统上都是先后退、再前进，不跟着系统换位置
 */
export function Guide({
  pages,
  at,
  onAtChange,
  onDone,
}: {
  pages: readonly GuidePage[];
  /** 第几页，从 0 开始 */
  at: number;
  onAtChange: (at: number) => void;
  /** 看完或者跳过 */
  onDone: () => void;
}) {
  const footer = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  // 翻页以后“上一步”“跳过”可能没了
  const keep = useFocusKeep(footer, () => next.current);
  const last = at === pages.length - 1;
  useShortcuts([
    { shortcut: "left", run: () => onAtChange(at - 1), disabled: at === 0 },
    { shortcut: "right", run: () => onAtChange(at + 1), disabled: last },
  ]);
  const page = pages[at];
  if (!page) return null;
  const { title, description, art, children } = page;

  return (
    <div className="flex min-h-0 flex-1 p-2">
      {art && (
        <div
          key="art"
          aria-hidden
          className="flex w-88 shrink-0 flex-col items-center justify-center gap-3 overflow-clip rounded-ui-lg bg-ui-brand-subtle p-6 forced-colors:outline"
        >
          {art}
        </div>
      )}
      <div key="page" className="flex min-w-0 flex-1 flex-col">
        <div
          className={cx(
            "flex min-h-0 flex-1 flex-col justify-center",
            art ? "pr-8 pl-10" : "gap-6 px-16 py-6",
          )}
        >
          {/* 翻页以后焦点还在按钮上，读屏念新的一页 */}
          <div aria-live="polite" className={cx("flex flex-col", art ? "gap-3" : "gap-1")}>
            <h1 className="text-ui-2xl leading-ui-tight font-bold">{title}</h1>
            <p className={cx("text-ui-md text-ui-text-secondary", art ? "leading-ui-relaxed" : "")}>
              {description}
            </p>
          </div>
          {children}
        </div>
        <div
          ref={footer}
          {...keep}
          className={cx("flex h-14 shrink-0 items-center gap-2 pr-2", art ? "pl-10" : "pl-4")}
        >
          <span
            aria-label={`第 ${at + 1} 页，共 ${pages.length} 页`}
            role="img"
            className="flex-1 font-ui-number text-ui-sm text-ui-text-secondary"
          >
            {at + 1} / {pages.length}
          </span>
          {!last && (
            <Button key="skip" variant="ghost" size="lg" onClick={onDone}>
              跳过
            </Button>
          )}
          {at > 0 && (
            <Button key="back" variant="ghost" size="lg" onClick={() => onAtChange(at - 1)}>
              上一步
            </Button>
          )}
          <Button
            key="next"
            ref={next}
            size="lg"
            onClick={(event) => {
              if (!last) onAtChange(at + 1);
              // 连着点“下一步”，不会顺手把最后一页也点过去
              else if (event.detail < 2) onDone();
            }}
          >
            {last ? "开始使用" : "下一步"}
          </Button>
        </div>
      </div>
    </div>
  );
}
