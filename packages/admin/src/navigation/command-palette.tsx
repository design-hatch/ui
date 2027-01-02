"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { Dialog } from "@base-ui/react/dialog";
import { Search, SearchX } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { overlayClass } from "../parts/dialog-shell.tsx";
import { groupLine, groupTitle, optionRow } from "../parts/floating.ts";
import { Kbd } from "../basic/kbd.tsx";
import { useKeyText } from "../parts/shortcut-keys.ts";
import { cx, focusOuter, type IconComponent } from "../common/lib.ts";
import { NavLink } from "../common/nav-link.tsx";
import { Spinner } from "../feedback/spinner.tsx";
import { centerMotion } from "../parts/transitions.ts";
import { useShortcut } from "../parts/use-shortcut.ts";

export type CommandItem = {
  /** 所有组里都不重复 */
  value: string;
  label: string;
  /** 例如“报表 · 张三 · 昨天更新” */
  description?: string;
  icon?: IconComponent;
  /** 只负责写出来，例如 c；按键由页面自己接 */
  shortcut?: string;
  /** 不写出来、但也能搜到的词，例如拼音 */
  keywords?: string;
  /** 打开哪个页面 */
  href?: string;
  /** 执行什么操作。选了以后面板会关上 */
  onSelect?: () => void;
};

export type CommandGroup = { label: string; items: readonly CommandItem[] };

export type CommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 没输入时放最近使用和常用的操作。由页面搜索时，换成搜到的结果 */
  groups: readonly CommandGroup[];
  /** 按这个快捷键打开和关上，一般是 mod+k */
  shortcut?: string;
  placeholder?: string;
  /** 没输入、groups 也是空的时 */
  idleText?: string;
  /** 没搜到时写的一句和下面的小字 */
  emptyText?: (query: string) => string;
  emptyHint?: string;
  /**
   * 由页面搜索时传：输入停顿后触发，清空时传空字符串；搜到的放进 groups。
   * 不传就在 groups 里按文字找
   */
  onSearch?: (query: string) => void;
  /** 正在搜。原来的结果先留着，搜到之前按回车和方向键都不动，免得打开旧的 */
  loading?: boolean;
};

/** 停下来多久才搜，单位毫秒 */
const PAUSE = 300;

/** 命令面板 CommandPalette：搜页面、数据和操作。方向键移动，回车打开，Esc 关上 */
export function CommandPalette({ open, onOpenChange, shortcut, ...rest }: CommandPaletteProps) {
  useShortcut(shortcut, () => onOpenChange(!open));
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className={overlayClass} />
        <Dialog.Popup
          aria-label="命令面板"
          className={cx(
            // 上边不动，结果变多变少时只往下长
            "fixed top-[12dvh] left-1/2 z-50 flex max-h-[76dvh] w-125 max-w-[calc(100vw-48px)] -translate-x-1/2 flex-col rounded-ui-lg bg-ui-bg-raised ground-ui-raised shadow-ui-lg outline-none forced-colors:border",
            centerMotion,
          )}
        >
          <Content {...rest} onClose={() => onOpenChange(false)} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** 关上后整个卸下，下次打开是空的 */
function Content({
  groups,
  placeholder = "搜索页面、数据或操作",
  idleText = "输入关键词开始搜索",
  emptyText = (text) => `没有找到“${text}”`,
  emptyHint = "换个关键词，或检查拼写",
  onSearch,
  loading = false,
  onClose,
}: Omit<CommandPaletteProps, "open" | "onOpenChange" | "shortcut"> & { onClose: () => void }) {
  const [query, setQuery] = useState("");
  /** 用来找的字：拼音还没选完时，先不变 */
  const [keyword, setKeyword] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const searched = useRef("");
  /** 输入了、还没去搜的这一会儿，也算正在搜 */
  const [waiting, setWaiting] = useState(false);
  const busy = loading || waiting;
  const search = useRef(onSearch);
  useEffect(() => {
    search.current = onSearch;
  });
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      // 下次打开时要看到最近使用的，不是这次的结果
      if (searched.current !== "") search.current?.("");
      searched.current = "";
    },
    [],
  );

  const find = (text: string) => {
    setKeyword(text);
    setWaiting(onSearch !== undefined && text !== searched.current);
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => {
        setWaiting(false);
        if (searched.current === text) return;
        searched.current = text;
        search.current?.(text);
      },
      text === "" ? 0 : PAUSE,
    );
  };

  const shown = (onSearch ? groups : filter(groups, keyword)).filter(
    ({ items }) => items.length > 0,
  );
  return (
    <Autocomplete.Root
      inline
      open
      mode="none"
      autoHighlight="always"
      keepHighlight
      items={shown}
      itemToStringValue={(item: CommandItem) => item.label}
      value={query}
      onValueChange={(text, { reason, event }) => {
        // 选中一项时不把它的名称填进输入框
        if (reason === "item-press") return;
        setQuery(text);
        if (!(event as InputEvent).isComposing) find(text);
      }}
    >
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-ui-border-default px-4">
        {busy ? (
          <Spinner tone="neutral" />
        ) : (
          <Search size={20} className="shrink-0 text-ui-text-secondary" />
        )}
        <Autocomplete.Input
          aria-label={placeholder}
          aria-busy={busy || undefined}
          placeholder={placeholder}
          onKeyDown={(event) => {
            if (!busy || !["Enter", "ArrowDown", "ArrowUp"].includes(event.key)) return;
            event.preventDefault();
            event.preventBaseUIHandler();
          }}
          onCompositionEnd={(event) => find(event.currentTarget.value)}
          className="min-w-0 flex-1 bg-transparent text-ui-lg text-ui-text-primary outline-none placeholder:text-ui-text-tertiary"
        />
        <Dialog.Close aria-label="关闭" className={cx("flex shrink-0 rounded-ui-sm", focusOuter)}>
          <Kbd keys="esc" />
        </Dialog.Close>
      </div>
      <Autocomplete.Empty>
        <div className="flex h-45 flex-col items-center justify-center gap-2 px-4 text-center">
          {busy ? (
            <Note icon={<Spinner size={24} tone="neutral" />} title="正在搜索" />
          ) : keyword === "" ? (
            <Note icon={<Search size={24} />} title={idleText} />
          ) : (
            <Note icon={<SearchX size={24} />} title={emptyText(keyword)} description={emptyHint} />
          )}
        </div>
      </Autocomplete.Empty>
      <Autocomplete.List className="flex min-h-0 scroll-py-2 flex-col gap-0.5 overflow-y-auto p-2 outline-none data-empty:hidden">
        {shown.map((group, index) => (
          <Autocomplete.Group
            key={group.label}
            items={group.items}
            className="flex flex-col gap-0.5"
          >
            {index > 0 && <Autocomplete.Separator className={groupLine} />}
            <Autocomplete.GroupLabel className={groupTitle}>{group.label}</Autocomplete.GroupLabel>
            {group.items.map((item) => (
              <Item key={item.value} item={item} onClose={onClose} />
            ))}
          </Autocomplete.Group>
        ))}
      </Autocomplete.List>
      <div
        aria-hidden
        className="flex h-10 shrink-0 items-center gap-4 border-t border-ui-border-default px-4 text-ui-xs text-ui-text-secondary"
      >
        <span className="flex items-center gap-1.5">
          <Kbd keys="↑" />
          选择
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd keys="enter" />
          打开
        </span>
      </div>
    </Autocomplete.Root>
  );
}

type ItemProps = {
  item: CommandItem;
  onClose: () => void;
};

function Item({ item, onClose }: ItemProps) {
  const { label, description, icon: Icon, shortcut, href, onSelect } = item;
  return (
    <Autocomplete.Item
      value={item}
      render={href === undefined ? undefined : <NavLink href={href} />}
      onClick={() => {
        onClose();
        onSelect?.();
      }}
      className={cx(optionRow, "shrink-0 text-ui-text-primary")}
    >
      {Icon && <Icon size={16} className="shrink-0 text-ui-text-secondary" />}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate">{label}</span>
        {description && (
          <span className="truncate text-ui-xs text-ui-text-secondary">{description}</span>
        )}
      </span>
      {shortcut && <Shortcut keys={shortcut} />}
    </Autocomplete.Item>
  );
}

const Shortcut = ({ keys }: { keys: string }) => (
  <span className="shrink-0 font-ui-number text-ui-xs text-ui-text-tertiary">
    {useKeyText(keys)}
  </span>
);

type NoteProps = {
  icon: ReactNode;
  title: string;
  description?: string;
};

const Note = ({ icon, title, description }: NoteProps) => (
  <>
    <span className="text-ui-text-tertiary">{icon}</span>
    <p className="text-ui-md font-ui-medium text-ui-text-primary">{title}</p>
    {description && <p className="text-ui-xs text-ui-text-secondary">{description}</p>}
  </>
);

/** 空格隔开的几个词都要有，大小写不分 */
function filter(groups: readonly CommandGroup[], keyword: string): readonly CommandGroup[] {
  const words = keyword.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return groups;
  return groups.map((group) => ({
    ...group,
    items: group.items.filter(({ label, description, keywords }) => {
      const text = [label, description, keywords].join(" ").toLowerCase();
      return words.every((word) => text.includes(word));
    }),
  }));
}
