"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { Dialog } from "@base-ui/react/dialog";
import { isComposing } from "@ui/base-web/composing";
import { Search } from "lucide-react";
import { memo, type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Kbd } from "../basic/kbd.tsx";
import { cx, type IconComponent, mergeClasses, noDrag, thinScroll } from "../common/lib.ts";
import { NavLink } from "../common/nav-link.tsx";
import { searchCommands, sinkDisabled } from "../parts/command-search.ts";
import { useDialogFocus } from "../parts/dialog-focus.ts";
import {
  floatingMark,
  floatingShadow,
  groupTitle,
  modalMark,
  paletteBackdrop,
} from "../parts/floating.ts";
import { keepEvents } from "../parts/keep-events.ts";
import { backdropMotion, centerMotion } from "../parts/transitions.ts";
import { usePopupContainer } from "../common/platform.tsx";
import type { Shortcut } from "../common/shortcut.ts";
import { Spinner } from "../feedback/spinner.tsx";
import { useShortcut } from "../common/use-shortcut.ts";

export type CommandItem = {
  /** 所有组里都不重复 */
  value: string;
  label: string;
  /** 写在名称右边，例如文件在哪个文件夹 */
  description?: string;
  icon?: IconComponent;
  /** 只负责写出来，按键由页面的命令表接 */
  shortcut?: Shortcut;
  /** 不写出来也能搜到的词，用空格隔开，例如拼音“xiangmujihua xmjh” */
  keywords?: string;
  /** 现在做不了的：看得到，执行不了，排在最后 */
  disabled?: boolean;
  /** 应用里有地址的写 href，其余写 onSelect。面板先关上，再执行 */
  href?: string;
  onSelect?: () => void;
};

export type CommandGroup = { label: string; items: readonly CommandItem[] };

export type CommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 没写字时放最近使用的。由页面搜索时，换成搜到的结果 */
  groups: readonly CommandGroup[];
  /** 不传 onSearch、写了字时在这里面找，不写就在 groups 里找。例如平时只放三条最近使用的，写了字找全部命令 */
  all?: readonly CommandGroup[];
  /** 按这个快捷键打开，再按一次关上，一般是 mod+shift+p。已经登记在页面的命令表里时不用写 */
  shortcut?: Shortcut;
  placeholder?: string;
  /** 打开时已经写着的字，例如从别处带过来的。每次打开都是它 */
  defaultQuery?: string;
  /** 由页面搜索时传：停下来以后触发，清空和关上时传空字符串；搜到的放进 groups */
  onSearch?: (query: string) => void;
  /** 正在搜。原来的结果先留着，搜到之前按回车和方向键都不动，免得执行旧的 */
  loading?: boolean;
  /** 没搜成时写原因，代替结果，例如“没有连上网络，搜不了云端的文件” */
  error?: string;
  /** 一个字都没写、也没有最近使用的可以放时 */
  idleText?: string;
  loadingText?: string;
  /** 没找到时写的一句，和下面的建议 */
  emptyText?: (query: string) => string;
  emptyHint?: string;
  /** 最下面 ↑↓ 和回车旁边的字 */
  selectLabel?: string;
  runLabel?: string;
  classNames?: {
    /** 搜索框和结果外面那一层，没有底色。默认宽 600、离顶上 96 */
    panel?: string;
    /** 一条命令 */
    item?: string;
  };
};

/** 停下来多久才搜，单位毫秒 */
const PAUSE = 300;

const card = cx("rounded-ui-xl bg-ui-bg-raised ground-ui-raised", floatingShadow, noDrag);
/** 外框是透明的，点两张卡片中间的空当等于点遮罩；正在关的时候都点不到 */
const touch = "pointer-events-auto in-data-ending-style:pointer-events-none";

/**
 * 命令面板 CommandPalette：用键盘找到任何操作、文件或设置。光标一直在输入框里，
 * ↑↓ 选，回车执行，Esc、点外面关上。鼠标移上去和键盘选的是同一个高亮
 */
export function CommandPalette(props: CommandPaletteProps) {
  const { open, onOpenChange, shortcut } = props;
  const popup = useRef<HTMLDivElement>(null);
  const { finalFocus, settle } = useDialogFocus(popup, open, undefined);
  // 分成两条：别的对话框开着时打不开，自己开着时能关
  useShortcut(shortcut, () => onOpenChange(true), { disabled: open });
  useShortcut(shortcut, () => onOpenChange(false), { disabled: !open, inDialog: true });

  /** 点按时要看最新的：正在关的时候内容不再更新，连按两次回车只执行一次 */
  const latest = useRef(props);
  useLayoutEffect(() => {
    latest.current = props;
  });
  return (
    <Dialog.Root
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(now) => {
        // 焦点在拿掉面板时才还回去，再等一拍
        if (!now) setTimeout(settle);
      }}
    >
      <Dialog.Portal container={usePopupContainer()}>
        <div {...keepEvents} className="pointer-events-none absolute inset-0 z-50">
          <Dialog.Backdrop
            forceRender
            className={cx(
              paletteBackdrop,
              backdropMotion,
              "pointer-events-auto data-ending-style:pointer-events-none",
            )}
          />
          <Dialog.Popup
            ref={popup}
            {...floatingMark}
            {...modalMark}
            aria-label="命令面板"
            finalFocus={finalFocus}
            onMouseDown={(event) => {
              // 点标题、提示这些地方，光标还在输入框里
              if (!(event.target instanceof HTMLInputElement)) event.preventDefault();
            }}
            className={mergeClasses(
              // 上边不动，结果变多变少时只往下长
              "absolute top-24 left-1/2 z-50 flex max-h-[calc(100%-120px)] w-150 max-w-[calc(100%-48px)] -translate-x-1/2 flex-col gap-3 outline-none",
              centerMotion,
              props.classNames?.panel,
            )}
          >
            <Content {...props} latest={latest} />
          </Dialog.Popup>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

type ContentProps = CommandPaletteProps & { latest: RefObject<CommandPaletteProps> };

/** 关上后整个卸下，下次打开是空的。正在关的时候不再更新，“最近使用”不会在眼前换位置 */
const Content = memo(
  function Content({
    groups,
    all = groups,
    placeholder = "搜索命令、文件和设置",
    onSearch,
    loading = false,
    error,
    idleText = "输入文字开始搜索",
    loadingText = "正在搜索",
    emptyText = (text) => `没有找到“${text}”`,
    emptyHint = "换个说法试试",
    selectLabel = "选择",
    runLabel = "执行",
    classNames,
    defaultQuery = "",
    latest,
  }: ContentProps) {
    const list = useRef<HTMLDivElement>(null);
    const [query, setQuery] = useState(defaultQuery);
    /** 用来找的字：拼音还没选完时，先不变 */
    const [keyword, setKeyword] = useState(defaultQuery);
    const { waiting, search } = useSearch(latest);
    const busy = loading || waiting;

    const find = (text: string) => {
      setKeyword(text);
      if (onSearch) search(text);
    };
    // 打开时就写着字的，也要去搜一遍
    useEffect(() => {
      if (onSearch && defaultQuery) search(defaultQuery);
      // 只在刚打开时
    }, []);
    const written = keyword.trim() !== "";
    const shown = error
      ? []
      : sinkDisabled(
          onSearch
            ? groups.filter(({ items }) => items.length > 0)
            : searchCommands(written ? all : groups, keyword),
        );

    // 高亮跟着这个字符串走，不跟着位置：命令晚一步多出来几条，停着的还是原来那一条。
    // 搜完一轮换一批，从第一条看起
    const [round, setRound] = useState({ busy, count: 0 });
    if (round.busy !== busy) setRound({ busy, count: round.count + (busy ? 0 : 1) });
    const idOf = ({ value }: CommandItem) => `${round.count} ${value}`;

    // 换了一批结果，从头看起
    useLayoutEffect(() => {
      if (list.current) list.current.scrollTop = 0;
    }, [keyword, busy]);

    const run = ({ onSelect }: CommandItem) => {
      if (!latest.current.open) return;
      latest.current.onOpenChange(false);
      onSelect?.();
    };
    return (
      <Autocomplete.Root
        inline
        open
        // 自己找，Base UI 不再筛一遍
        mode="none"
        autoHighlight="always"
        keepHighlight
        items={shown.map(({ items }) => ({ items: items.map(idOf) }))}
        value={query}
        onValueChange={(text, { reason, event }) => {
          // 选中一项时不把它的名称填进输入框
          if (reason === "item-press") return;
          setQuery(text);
          if (!(event as InputEvent).isComposing) find(text);
        }}
      >
        <div className={cx(card, touch, "flex min-h-14 shrink-0 items-center gap-3 pr-4 pl-5")}>
          {loading ? (
            <Spinner tone="neutral" />
          ) : (
            <Search size={20} className="shrink-0 text-ui-text-secondary" />
          )}
          <Autocomplete.Input
            aria-label={placeholder}
            aria-busy={busy || undefined}
            placeholder={placeholder}
            spellCheck={false}
            onKeyDown={(event) => {
              // 选拼音时的按键归输入法
              if (isComposing(event)) return event.preventBaseUIHandler();
              // 什么都没写时，Base UI 把空格当成执行停着的那一条
              if (event.key === " " && event.currentTarget.value === "")
                return event.preventBaseUIHandler();
              const enter = event.key === "Enter";
              if (!enter && event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
              // 按住回车打开的，不能接着把第一项也执行了
              if (!busy && !(enter && event.repeat)) return;
              event.preventDefault();
              event.preventBaseUIHandler();
            }}
            onCompositionEnd={(event) => find(event.currentTarget.value)}
            className="min-w-0 flex-1 bg-transparent text-ui-lg text-ui-text-primary caret-ui-border-focus outline-none placeholder:text-ui-text-tertiary"
          />
          {/* 光标不离开输入框，Tab 不停在这里 */}
          <Dialog.Close aria-label="关闭" tabIndex={-1} className="flex shrink-0 cursor-default">
            <Kbd shortcut="esc" />
          </Dialog.Close>
        </div>
        <div className={cx(card, touch, "flex max-h-110 min-h-0 flex-col")}>
          <Autocomplete.Empty>
            {shown.length === 0 && (
              <div className="flex min-h-34 flex-col items-center justify-center gap-1 px-6 text-center wrap-anywhere">
                {busy ? (
                  <Note title={loadingText} />
                ) : error ? (
                  <Note title={error} />
                ) : written ? (
                  <Note title={emptyText(keyword.trim())} hint={emptyHint} />
                ) : (
                  <Note title={idleText} />
                )}
              </div>
            )}
          </Autocomplete.Empty>
          <Autocomplete.List
            ref={list}
            aria-label="结果"
            className={cx(
              "relative min-h-0 scroll-py-2 overflow-y-auto overscroll-contain p-2 outline-none data-empty:hidden",
              thinScroll,
            )}
          >
            {shown.map((group, index) => (
              <Autocomplete.Group key={`${index}-${group.label}`} items={group.items.map(idOf)}>
                <Autocomplete.GroupLabel className={groupTitle}>
                  {group.label}
                </Autocomplete.GroupLabel>
                {group.items.map((item, at) => (
                  <Autocomplete.Item
                    key={item.value}
                    value={idOf(item)}
                    disabled={item.disabled}
                    render={item.href === undefined ? undefined : <NavLink href={item.href} />}
                    onClick={() => run(item)}
                    // 回到一组的第一项时，标题也露出来
                    className={mergeClasses(row, at === 0 && "scroll-mt-9", classNames?.item)}
                  >
                    <Line {...item} />
                  </Autocomplete.Item>
                ))}
              </Autocomplete.Group>
            ))}
          </Autocomplete.List>
          <div
            aria-hidden
            className="flex min-h-10.25 shrink-0 items-center gap-4 border-t border-ui-border-default px-4 text-ui-xs text-ui-text-secondary select-none"
          >
            <span className="flex items-center gap-1.5">
              <Kbd shortcut="↑↓" />
              {selectLabel}
            </span>
            <span className="flex items-center gap-1.5">
              <Kbd shortcut="enter" />
              {runLabel}
            </span>
          </div>
        </div>
      </Autocomplete.Root>
    );
  },
  (_, next) => !next.open,
);

/** 停下来才交给页面搜。关上时清空，下次打开看到的是最近使用的，不是这次的结果 */
function useSearch(latest: RefObject<CommandPaletteProps>) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const searched = useRef("");
  /** 写了、还没去搜的这一会儿，也算正在搜 */
  const [waiting, setWaiting] = useState(false);
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      if (searched.current !== "") latest.current.onSearch?.("");
      searched.current = "";
    },
    [latest],
  );
  const search = (text: string) => {
    clearTimeout(timer.current);
    setWaiting(text !== searched.current);
    const send = () => {
      setWaiting(false);
      if (searched.current === text) return;
      searched.current = text;
      latest.current.onSearch?.(text);
    };
    if (text === "") send();
    else timer.current = setTimeout(send, PAUSE);
  };
  return { waiting, search };
}

const row = cx(
  "group/item flex min-h-10 w-full cursor-default items-center gap-3 rounded-ui-md px-3 py-1 text-left text-ui-sm text-ui-text-primary outline-none select-none",
  "data-disabled:text-ui-text-disabled",
  "not-data-disabled:data-highlighted:bg-ui-brand-muted not-data-disabled:data-highlighted:text-ui-brand-text",
  // 高对比度下看不出底色，给停着的一行描边
  "forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:-outline-offset-2 forced-colors:data-highlighted:outline-solid",
);

const quiet = "group-data-disabled/item:text-ui-text-disabled";

const Line = ({ icon: Icon, label, description, shortcut }: CommandItem) => (
  <>
    {Icon && (
      <Icon
        size={16}
        className={cx(
          "shrink-0 text-ui-text-secondary not-group-data-disabled/item:group-data-highlighted/item:text-ui-brand-text",
          quiet,
        )}
      />
    )}
    <span className="min-w-0 truncate font-ui-medium">{label}</span>
    {/* 名称很长时，说明也留得下几个字 */}
    <span
      className={cx(
        "flex-1 truncate text-ui-xs text-ui-text-tertiary",
        description ? "min-w-16" : "min-w-0",
        quiet,
      )}
    >
      {description}
    </span>
    {shortcut && <Kbd shortcut={shortcut} type="plain" className={quiet} />}
  </>
);

const Note = ({ title, hint }: { title: string; hint?: string }) => (
  <>
    <span className="text-ui-sm font-ui-medium text-ui-text-primary">{title}</span>
    {hint && <span className="text-ui-xs text-ui-text-secondary">{hint}</span>}
  </>
);
