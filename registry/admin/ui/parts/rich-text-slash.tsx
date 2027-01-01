"use client";

import { Popover } from "@base-ui/react/popover";
import { PluginKey } from "@tiptap/pm/state";
import { type ChainedCommands, type Editor, Extension } from "@tiptap/react";
import { exitSuggestion, findSuggestionMatch, Suggestion } from "@tiptap/suggestion";
import {
  Code,
  Heading1,
  Heading2,
  Heading3,
  Image,
  List,
  ListOrdered,
  Quote,
  Table,
} from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { floatingBox, floatingLayer, optionRow } from "@/components/ui/parts/floating";
import type { IconComponent } from "@/components/ui/lib";

type SlashItem = {
  label: string;
  icon: IconComponent;
  /** 不切换输入法时，打这些也能找到 */
  keywords: readonly string[];
  /** 插入图片的由编辑器自己处理 */
  insert?: (chain: ChainedCommands) => ChainedCommands;
};

export const TABLE = { rows: 3, cols: 3, withHeaderRow: true };

const heading = (level: 1 | 2 | 3, icon: IconComponent): SlashItem => ({
  label: `标题 ${level}`,
  icon,
  keywords: [`h${level}`, "heading"],
  insert: (chain) => chain.setHeading({ level }),
});

const ITEMS: readonly SlashItem[] = [
  heading(1, Heading1),
  heading(2, Heading2),
  heading(3, Heading3),
  {
    label: "无序列表",
    icon: List,
    keywords: ["ul", "list"],
    insert: (chain) => chain.toggleBulletList(),
  },
  {
    label: "有序列表",
    icon: ListOrdered,
    keywords: ["ol", "list"],
    insert: (chain) => chain.toggleOrderedList(),
  },
  { label: "引用", icon: Quote, keywords: ["quote"], insert: (chain) => chain.toggleBlockquote() },
  { label: "代码", icon: Code, keywords: ["code"], insert: (chain) => chain.toggleCodeBlock() },
  {
    label: "表格",
    icon: Table,
    keywords: ["table"],
    insert: (chain) => chain.insertTable(TABLE),
  },
];
const IMAGE: SlashItem = { label: "图片", icon: Image, keywords: ["image"] };

const slashKey = new PluginKey("slashMenu");

type Menu = {
  editor: Editor;
  items: readonly SlashItem[];
  /** 菜单跟着哪里走：打的那个 / */
  rect: () => DOMRect | null;
  choose: (item: SlashItem) => void;
};

/**
 * 斜杠菜单：在段落开头或空格后面打 / 出现，接着打字筛选，方向键选，回车插入，Esc 关掉。
 * 焦点一直在编辑区里，读屏靠 aria-activedescendant 念现在停在哪一项。
 * onImage 是选了“图片”时做什么，不传就没有这一项
 */
export function useSlashMenu(onImage: ((editor: Editor) => void) | undefined) {
  const id = useId();
  const [menu, setMenu] = useState<Menu>();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  /** 按键时要用最新的，等不到画完 */
  const live = useRef({ menu, open, active, onImage });
  useEffect(() => {
    live.current.onImage = onImage;
  });

  const extension = useMemo(() => {
    const stop = (index: number) => {
      live.current.active = index;
      setActive(index);
    };
    const show = (next: Menu | undefined) => {
      live.current.open = next !== undefined;
      setOpen(next !== undefined);
      // 关的时候留着内容，淡出时才不会先空掉
      if (!next) return;
      live.current.menu = next;
      setMenu(next);
      stop(0);
    };
    const suggestion = (editor: Editor) =>
      Suggestion<SlashItem, SlashItem>({
        editor,
        pluginKey: slashKey,
        // 中文输入法下按 / 可能打出顿号，也认
        findSuggestionMatch: (config) =>
          findSuggestionMatch({ ...config, char: "/" }) ??
          findSuggestionMatch({ ...config, char: "、" }),
        allow: ({ state: { doc, selection }, range }) => {
          const { $from } = selection;
          if ($from.parent.type.spec.code) return false;
          // 前面的字换过格式时，Suggestion 会把交界处当成开头，所以自己再看一眼前一个字
          const before = Math.max($from.start(), range.from - 1);
          return !doc.textBetween(before, range.from, undefined, "\n").trim();
        },
        items: ({ query }) => {
          // 拼音还没选完，先不筛选
          if (editor.view.composing && live.current.menu) return [...live.current.menu.items];
          const word = query.toLowerCase();
          return [...ITEMS, ...(live.current.onImage ? [IMAGE] : [])].filter(
            ({ label, keywords, icon }) =>
              // 表格里不再套表格
              !(icon === Table && editor.isActive("table")) &&
              (label.replace(" ", "").includes(word) ||
                keywords.some((keyword) => keyword.startsWith(word))),
          );
        },
        command: ({ range, props: item }) => {
          const chain = editor.chain().focus().deleteRange(range);
          if (item.insert) item.insert(chain).run();
          else {
            chain.run();
            live.current.onImage?.(editor);
          }
        },
        render: () => ({
          onUpdate: ({ items, loading, clientRect, command }) => {
            if (loading) return;
            show(
              items.length > 0
                ? { editor, items, rect: () => clientRect?.() ?? null, choose: command }
                : undefined,
            );
          },
          onExit: () => show(undefined),
          onKeyDown: ({ event }) => {
            const { menu: now, open: shown, active: index } = live.current;
            if (!shown || !now) return false;
            const { length } = now.items;
            if (event.key === "ArrowDown") stop((index + 1) % length);
            else if (event.key === "ArrowUp") stop((index - 1 + length) % length);
            else if (event.key === "Enter") {
              const item = now.items[index];
              if (item) now.choose(item);
            } else {
              // Esc 只关菜单，外面的对话框不跟着关
              if (event.key === "Escape") event.stopPropagation();
              return false;
            }
            return true;
          },
        }),
      });
    return Extension.create({
      name: "slashMenu",
      // 回车、方向键先给菜单
      priority: 1000,
      addProseMirrorPlugins() {
        return [suggestion(this.editor)];
      },
      onBlur() {
        if (live.current.open) exitSuggestion(this.editor.view, slashKey);
      },
    });
  }, []);

  return {
    extension,
    /** 写在编辑区上 */
    attributes: {
      "aria-haspopup": "listbox",
      "aria-controls": open ? id : undefined,
      "aria-activedescendant": open ? `${id}-${active}` : undefined,
    },
    // 页面收起来又回来时，编辑器会重新建，旧的菜单不能再画
    popup: menu && !menu.editor.isDestroyed && (
      <Popover.Root
        open={open}
        onOpenChange={(next) => {
          if (!next && live.current.open) exitSuggestion(menu.editor.view, slashKey);
        }}
      >
        <Popover.Portal>
          <Popover.Positioner
            anchor={{
              getBoundingClientRect: () => menu.rect() ?? new DOMRect(),
              contextElement: menu.editor.view.dom,
            }}
            align="start"
            sideOffset={4}
            collisionPadding={8}
            className={floatingLayer}
          >
            <Popover.Popup
              id={id}
              role="listbox"
              aria-label="插入内容"
              initialFocus={false}
              finalFocus={false}
              // 焦点留在编辑区里
              onMouseDown={(event) => event.preventDefault()}
              className={`${floatingBox} relative flex max-h-(--available-height) w-50 flex-col gap-0.5 overflow-y-auto p-1`}
            >
              {menu.items.map((item, index) => (
                <Option
                  key={item.label}
                  id={`${id}-${index}`}
                  item={item}
                  active={index === active}
                  onActive={() => {
                    live.current.active = index;
                    setActive(index);
                  }}
                  onChoose={() => live.current.open && menu.choose(item)}
                />
              ))}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    ),
  };
}

type OptionProps = {
  id: string;
  item: SlashItem;
  active: boolean;
  onActive: () => void;
  onChoose: () => void;
};

function Option({ id, item: { label, icon: Icon }, active, onActive, onChoose }: OptionProps) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (active) row.current?.scrollIntoView({ block: "nearest" });
  }, [active]);
  return (
    <div
      ref={row}
      id={id}
      role="option"
      aria-selected={active}
      data-highlighted={active || undefined}
      onMouseMove={() => !active && onActive()}
      onClick={onChoose}
      className={`${optionRow} shrink-0 text-ui-text-primary`}
    >
      <Icon size={16} className="shrink-0 text-ui-text-secondary" />
      {label}
    </div>
  );
}
