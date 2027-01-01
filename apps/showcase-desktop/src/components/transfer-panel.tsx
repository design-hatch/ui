import {
  CirclePause,
  CirclePlay,
  CircleX,
  Ellipsis,
  FolderOpen,
  Pause,
  Play,
  RotateCw,
  X,
} from "lucide-react";
import { memo, type RefObject, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useFocusKeep } from "@ui/base-web/focus-return";
import { DropdownMenu, MenuItem } from "@ui/desktop/dropdown-menu";
import { FloatingPanel, FloatingPanelToggle } from "@ui/desktop/floating-panel";
import { IconButton } from "@ui/desktop/icon-button";
import { cx, focusInner, mergeClasses, thinScroll } from "@ui/desktop/lib";
import { ProgressBar } from "@ui/desktop/progress-bar";
import { StatusIcon } from "@ui/desktop/status-icon";
import { iconOfFile } from "./file-icon";
import { bulkKeys, progressOf, summarize, type Transfer, transferText } from "./transfer-text";

export type { Transfer, TransferState } from "./transfer-text";

/** 单项和全部走同一个回调，key 放在数组里。没传的，对应的按钮不出现 */
type Actions = {
  onPause?: (keys: readonly string[]) => void;
  onResume?: (keys: readonly string[]) => void;
  /** 取消还没传完的，去掉失败的。组件不会自己从列表里拿掉它 */
  onCancel?: (keys: readonly string[]) => void;
  onRetry?: (keys: readonly string[]) => void;
  /** 完成以后打开所在的位置 */
  onReveal?: (key: string) => void;
};

type Verb = "上传" | "下载" | "导出";

export type TransferPanelProps = Actions & {
  /** 按先后排，变成空的时候面板自己离开。没有变的几项传原来的对象，上千项时只重画变了的 */
  transfers: readonly Transfer[];
  /** 在做什么，写进标题。混在一起时另写，例如“传输” */
  verb?: Verb | (string & {});
  open: boolean;
  /** 全部结束以后点关闭时传 false；还在传的时候点，只收成一行 */
  onOpenChange: (open: boolean) => void;
  /** 收成一行。不传时组件自己管 */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  defaultCollapsed?: boolean;
  /** 放在哪里，例如 absolute right-5 bottom-14 */
  className?: string;
};

/** 全部完成以后，过这么久收成一行 */
const REST = 5000;

/**
 * 传输面板 TransferPanel：上传、下载、导出共用，放在右下角。真正的传输由使用方做，做到哪一步就传哪一个状态。
 * 全部完成 5 秒后收成一行，鼠标或焦点在上面时不收，有失败的也不收
 */
export function TransferPanel({
  transfers: given,
  verb = "上传",
  open,
  onOpenChange,
  collapsed: controlled,
  onCollapsedChange,
  defaultCollapsed = false,
  className,
  ...actions
}: TransferPanelProps) {
  // 全部取消以后列表空了，面板还要淡出，这时画的是空之前的样子
  const [last, setLast] = useState(given);
  if (given.length > 0 && given !== last) setLast(given);
  const transfers = given.length > 0 ? given : last;
  const shown = open && given.length > 0;

  const [own, setOwn] = useState(defaultCollapsed);
  // 关掉以后再打开，不管上次收没收起
  const [was, setWas] = useState(shown);
  if (shown !== was) {
    setWas(shown);
    if (shown) setOwn(defaultCollapsed);
  }
  const collapsed = controlled ?? own;
  const collapse = (next: boolean) => {
    setOwn(next);
    onCollapsedChange?.(next);
  };
  const { title, over, succeeded } = summarize(transfers, verb);
  /** 还在传的时候点关闭只收成一行，已经收着就没有别的可做 */
  const stuck = collapsed && !over;

  const box = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const row = useRowFocus(box, list, toggle);

  const latest = useRef({ ...actions, collapse });
  useLayoutEffect(() => {
    latest.current = { ...actions, collapse };
  });
  const resting = succeeded && shown && !collapsed;
  useEffect(() => {
    if (!resting) return;
    // 隔一会儿看一次，不记移进移出：点了菜单里的一项，菜单没了，就收不到移出
    let since = Date.now();
    const timer = setInterval(() => {
      const { current: panel } = box;
      const used =
        panel?.matches(":hover") ||
        panel?.contains(document.activeElement) ||
        panel?.querySelector("[data-popup-open]");
      if (used) since = Date.now();
      else if (Date.now() - since >= REST) {
        // 只说一次：页面管着 collapsed 又不收的，由它
        clearInterval(timer);
        latest.current.collapse(true);
      }
    }, 250);
    return () => clearInterval(timer);
  }, [resting]);

  return (
    <FloatingPanel
      {...row}
      ref={box}
      open={shown}
      collapsed={collapsed}
      onCollapsedChange={collapse}
      aria-label={`${verb}进度`}
      className={mergeClasses("group/panel z-10 w-86 max-w-full", className)}
      header={
        <>
          <p
            role="status"
            className="min-w-0 flex-1 truncate text-ui-sm font-ui-semibold text-ui-text-primary"
          >
            {title}
          </p>
          <BulkMenu transfers={transfers} verb={verb} {...actions} />
          <FloatingPanelToggle ref={toggle} />
          <IconButton
            icon={X}
            label={stuck ? "传完或取消以后才能关闭" : "关闭"}
            size="sm"
            // 刚收成一行时焦点还在它上面，不能丢
            focusableWhenDisabled
            disabled={stuck}
            onClick={(event) => {
              // 取消第一项以后面板矮一截，连点的第二下会落在这里，不算
              if (event.detail > 1) return;
              if (over) onOpenChange(false);
              else collapse(true);
            }}
          />
        </>
      }
    >
      <ul
        ref={list}
        aria-label={`${verb}的文件`}
        className={cx(
          // 露出 5 项，再多自己滚动
          "relative max-h-75 overflow-y-auto overscroll-contain border-t border-ui-border-default pb-1",
          thinScroll,
        )}
      >
        {transfers.map((transfer) => (
          <Row
            key={transfer.key}
            transfer={transfer}
            verb={verb}
            latest={latest}
            pause={!!actions.onPause}
            resume={!!actions.onResume}
            cancel={!!actions.onCancel}
            retry={!!actions.onRetry}
            reveal={!!actions.onReveal}
          />
        ))}
      </ul>
    </FloatingPanel>
  );
}

type RowProps = {
  transfer: Transfer;
  verb: string;
  latest: RefObject<Actions>;
  pause: boolean;
  resume: boolean;
  cancel: boolean;
  retry: boolean;
  reveal: boolean;
};

/**
 * 面板里的一行，这一项没变就不重画。页面传的回调多半每次都是新写的，不拿来比：
 * 只看有没有，点的时候再从 latest 里取最新的
 */
const Row = memo(function Row({
  transfer,
  verb,
  latest,
  pause,
  resume,
  cancel,
  retry,
  reveal,
}: RowProps) {
  return (
    <TransferItem
      transfer={transfer}
      verb={verb}
      onPause={pause ? (keys) => latest.current.onPause?.(keys) : undefined}
      onResume={resume ? (keys) => latest.current.onResume?.(keys) : undefined}
      onCancel={cancel ? (keys) => latest.current.onCancel?.(keys) : undefined}
      onRetry={retry ? (keys) => latest.current.onRetry?.(keys) : undefined}
      onReveal={reveal ? (key) => latest.current.onReveal?.(key) : undefined}
    />
  );
});

/**
 * 按钮点完会换掉、整行会拿掉：焦点留在同一行上，那一行没了就去顶上来的那一行，都没有就到收起按钮。
 * 不放到旁边的按钮上：回车多按一下，刚重试的就取消了
 */
function useRowFocus(
  box: RefObject<HTMLElement | null>,
  list: RefObject<HTMLUListElement | null>,
  toggle: RefObject<HTMLButtonElement | null>,
) {
  const at = useRef(-1);
  const rows = () => Array.from(list.current?.children ?? []) as HTMLElement[];
  const keep = useFocusKeep(box, () => {
    const all = rows();
    return (at.current >= 0 && all[Math.min(at.current, all.length - 1)]) || toggle.current;
  });
  return {
    ...keep,
    onFocus: ({ target }: { target: EventTarget }) => {
      at.current = rows().findIndex((row) => row.contains(target as Node));
      keep.onFocus();
    },
  };
}

/** 对全部的操作。平时不露出来，鼠标移到面板上、键盘停进来才有；只有一项时用不上 */
function BulkMenu({
  transfers,
  verb,
  onPause,
  onResume,
  onRetry,
  onCancel,
}: Actions & { transfers: readonly Transfer[]; verb: string }) {
  const keys = bulkKeys(transfers);
  const items = [
    { icon: CirclePause, label: "全部暂停", keys: keys.pause, run: onPause },
    { icon: CirclePlay, label: "全部继续", keys: keys.resume, run: onResume },
    { icon: RotateCw, label: "重试失败的", keys: keys.retry, run: onRetry },
    { icon: CircleX, label: `取消全部${verb}`, keys: keys.cancel, run: onCancel },
  ].filter(({ run }) => run);
  if (transfers.length < 2 || !items.some((item) => item.keys.length > 0)) return null;
  return (
    <DropdownMenu
      width="sm"
      align="end"
      trigger={
        <IconButton
          icon={Ellipsis}
          label="对全部的操作"
          size="sm"
          className="not-group-hover/panel:not-group-focus-within/panel:not-data-popup-open:opacity-0 pointer-coarse:opacity-100!"
        />
      }
    >
      {items.map((item) => (
        <MenuItem
          key={item.label}
          icon={item.icon}
          disabled={item.keys.length === 0}
          onSelect={() => item.run?.(item.keys)}
        >
          {item.label}
        </MenuItem>
      ))}
    </DropdownMenu>
  );
}

const SPOKEN = { waiting: "", running: "正在进行", paused: "", done: "", error: "失败" };

export type TransferItemProps = Actions & {
  transfer: Transfer;
  verb?: Verb | (string & {});
  className?: string;
};

/** 传输项 TransferItem：面板里的一行。单独用时放在 <ul> 里 */
export function TransferItem({
  transfer,
  verb = "上传",
  onPause,
  onResume,
  onCancel,
  onRetry,
  onReveal,
  className,
}: TransferItemProps) {
  const { key, name, state, icon: Icon = iconOfFile(name) } = transfer;
  const id = useId();
  // 念按钮时带上是哪个文件
  const about = { size: "sm", "aria-describedby": `${id}-name` } as const;
  const once = (run: () => void) => (event: { detail: number }) => {
    // 连点的第二下不算：第一下以后这里可能换成了另一个按钮，或者顶上来了另一行
    if (event.detail <= 1) run();
  };
  const main = {
    waiting: null,
    running: onPause && { icon: Pause, label: "暂停", run: onPause },
    paused: onResume && { icon: Play, label: "继续", run: onResume },
    done: null,
    error: onRetry && { icon: RotateCw, label: "重试", run: onRetry },
  }[state];
  return (
    <li
      tabIndex={-1}
      aria-labelledby={`${id}-name ${id}-text`}
      className={cx(focusInner, "flex items-center gap-3 rounded-ui-md px-3 py-2", className)}
    >
      <Icon size={20} className="shrink-0 text-ui-text-secondary" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span
          id={`${id}-name`}
          title={name}
          className="truncate text-ui-sm font-ui-medium text-ui-text-primary"
        >
          {name}
        </span>
        {(state === "running" || state === "paused") && (
          <ProgressBar
            labelHidden
            label={`${name}${verb}进度`}
            value={progressOf(transfer)}
            state={state}
          />
        )}
        <span
          id={`${id}-text`}
          className={cx(
            "text-ui-xs wrap-anywhere tabular-nums",
            state === "error" ? "text-ui-error-text" : "text-ui-text-secondary",
          )}
        >
          {SPOKEN[state] && <span className="sr-only">{SPOKEN[state]}，</span>}
          {transferText(transfer, verb)}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-0.5">
        {state === "done" && <StatusIcon tone="success" size={16} />}
        {main && (
          <IconButton
            {...about}
            // 重试和暂停不是同一个按钮：正要点暂停时刚好失败了，不能变成重试
            key={state === "error" ? "retry" : "toggle"}
            icon={main.icon}
            label={main.label}
            onClick={once(() => main.run([key]))}
          />
        )}
        {state === "done"
          ? onReveal && (
              <IconButton
                {...about}
                icon={FolderOpen}
                label="打开位置"
                onClick={once(() => onReveal(key))}
              />
            )
          : onCancel && (
              <IconButton
                {...about}
                icon={X}
                label={state === "error" ? "移除" : "取消"}
                onClick={once(() => onCancel([key]))}
              />
            )}
      </div>
    </li>
  );
}
