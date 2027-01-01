import { ArrowLeft } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { tabStopIn } from "@ui/desktop/focus-return";
import { IconButton } from "@ui/desktop/icon-button";
import { Toolbar, type ToolbarProps } from "@ui/desktop/toolbar";
import { DETAIL, LIST } from "./pane-widths";
import { ResizablePane } from "./split-columns";
import { useKept } from "./use-kept";
import { useNarrow } from "./use-window-width";

/** 窗口窄于 790 时列表和详情一次只看一个，这里记着在看哪一个 */
export function useOneAtATime() {
  const narrow = useNarrow("oneAtATime");
  const [view, setView] = useKept<"list" | "detail">("view", "detail");
  return {
    narrow,
    view,
    /** 详情正看得见 */
    detailShown: !narrow || view === "detail",
    showDetail: () => setView("detail"),
    /** 详情工具栏最前面的返回，放得下两栏时没有 */
    onBack: narrow ? () => setView("list") : undefined,
  };
}

/**
 * 左边一列列表、右边是选中那一项的详情，例如聊天、邮件。列表那一列能拖宽，标题行不跟着滚。
 * 直接放在主窗口的外框里，外框传 threeColumns
 */
export function ListAndDetail({
  name,
  title,
  tools,
  list,
  detail,
  one: { narrow, view },
  hideList = false,
  rest = DETAIL,
}: {
  /** 记宽度用的名字 */
  name: string;
  /** 列表的标题 */
  title: string;
  /** 标题右边的 IconButton */
  tools?: ReactNode;
  list: ReactNode;
  /** 一个 ContentColumn */
  detail: ReactNode;
  one: Pick<ReturnType<typeof useOneAtATime>, "narrow" | "view">;
  /** 旁边还开着别的，放不下列表了 */
  hideList?: boolean;
  /** 列表旁边最少要留多宽 */
  rest?: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const before = useRef(view);
  // 换过去以后原来那一栏没了，焦点跟到新的一栏。里面自己抢过去的不动，例如聊天的输入框
  useEffect(() => {
    if (before.current === view) return;
    before.current = view;
    const { activeElement } = document;
    if (!narrow || (activeElement && box.current?.contains(activeElement))) return;
    const next =
      view === "list" ? tabStopIn(box.current) : box.current?.querySelector<HTMLElement>("button");
    next?.focus();
  }, [view, narrow]);

  const onlyList = narrow && view === "list";
  // 一屏正好一个 h1、一个 main：平时在详情里，只看列表时在这里
  const Heading = onlyList ? "h1" : "h2";
  const Column = onlyList ? "main" : "section";
  const column = (id?: string, width?: number) => (
    <Column
      id={id}
      aria-label={title}
      style={{ width }}
      className="flex min-w-0 shrink-0 flex-col gap-2 overflow-clip rounded-ui-xl bg-ui-bg-surface ground-ui-surface shadow-ui-sm forced-colors:outline"
    >
      <div className="mx-2 flex h-10 shrink-0 items-center gap-2 pr-1 pl-3">
        <Heading className="min-w-0 flex-1 truncate text-ui-lg font-ui-semibold text-ui-text-primary">
          {title}
        </Heading>
        {tools}
      </div>
      {list}
    </Column>
  );
  return (
    <div ref={box} className="flex min-w-0 flex-1 gap-3">
      {onlyList ? (
        <div className="flex min-w-0 flex-1 *:flex-1">{column()}</div>
      ) : (
        <>
          {!narrow && !hideList && (
            <ResizablePane name={name} label={`${title}列表宽度`} widths={LIST} rest={rest}>
              {({ id, width }) => column(id, width)}
            </ResizablePane>
          )}
          {detail}
        </>
      )}
    </div>
  );
}

/** 详情的标题行。窗口窄、只看详情时，最前面多一个返回列表 */
export const DetailToolbar = ({ onBack, ...toolbar }: ToolbarProps & { onBack?: () => void }) =>
  onBack ? (
    <div className="flex items-center gap-1">
      <IconButton icon={ArrowLeft} label="返回列表" onClick={onBack} />
      <Toolbar {...toolbar} className="min-w-0 flex-1" />
    </div>
  ) : (
    <Toolbar {...toolbar} />
  );
