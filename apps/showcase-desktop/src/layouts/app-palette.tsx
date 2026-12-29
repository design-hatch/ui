import { useState } from "react";
import {
  type CommandGroup,
  type CommandItem,
  CommandPalette,
} from "@/components/ui/command-palette";
import { usePlatform } from "@/components/ui/platform";
import { useShortcut } from "@/components/ui/use-shortcut";
import {
  COMMAND_IDS,
  type CommandId,
  commandLabel,
  commandOf,
  useCommandList,
  useCommands,
  usePaletteList,
  useShortcutOf,
} from "./commands";
import { useRemembered } from "./use-remembered";

/** 不放进面板的：它自己、作用在光标所在的框上的，还有系统菜单里才有的 */
const HIDDEN = [
  "palette",
  "undo",
  "redo",
  "cut",
  "copy",
  "paste",
  "select-all",
  "hide",
  "hide-others",
  "show-all",
] as const satisfies readonly CommandId[];
type Listed = Exclude<CommandId, (typeof HIDDEN)[number]>;
const isListed = (id: CommandId): id is Listed => !(HIDDEN as readonly CommandId[]).includes(id);

/** 用拼音也搜得到：全拼和每个字的第一个字母。命令表里加了一条，这里也要加 */
const SPELLED: Record<Listed, string> = {
  new: "xinjianwendang xjwd",
  "new-folder": "xinjianwenjianjia xjwjj",
  "new-window": "xinjianchuangkou xjck",
  open: "dakai dk",
  "open-window": "zaixinchuangkoudakai zxckdk",
  save: "baocun bc",
  "save-as": "lingcunwei lcw",
  export: "daochu dc",
  close: "guanbichuangkou gbck",
  find: "chazhao cz",
  rename: "chongmingming cmm",
  duplicate: "chuangjianfuben cjfb",
  move: "yidongdao ydd",
  info: "xianshijianjie xsjj",
  delete: "shanchu sc",
  sidebar: "xianshicebianlan xscbl",
  inspector: "xianshijianchaqi xsjcq",
  "status-bar": "xianshizhuangtailan xsztl",
  "zoom-in": "fangda fd",
  "zoom-out": "suoxiao sx",
  "full-screen": "jinruquanping jrqp quanping qp",
  minimize: "zuixiaohua zxh",
  settings: "pianhaoshezhi phsz",
  help: "shiyongshuoming sysm",
  update: "jianchagengxin jcgx",
  about: "guanyu gy",
  quit: "tuichu tc",
};

/** 命令和文件可能重名，给命令加上前缀。记“最近使用”时也用它 */
export const paletteCommand = (id: Listed) => `command:${id}`;

/** 记几个最近使用的 */
const RECENT = 6;
const isList = (value: unknown): value is readonly string[] =>
  Array.isArray(value) && value.every((one) => typeof one === "string");

export type AppPaletteProps = {
  /** 找得到的文件。detail 写在哪个文件夹 */
  files: readonly CommandItem[];
  /** 命令表以外的，例如“新建会议记录” */
  commands?: readonly CommandItem[];
  /** 偏好设置里的各项 */
  settings?: readonly CommandItem[];
  /** 还没用过时，“最近使用”里放哪几个，写它们的 value */
  suggested?: readonly string[];
  /** 这个窗口里不用列的命令，例如“打开”就是打开这个面板时 */
  without?: readonly Listed[];
  /** 一开始就打开着，写着什么字 */
  defaultOpen?: boolean;
  defaultQuery?: string;
};

/**
 * 应用的命令面板，每个窗口里放一个。命令从命令表取，再加上各处用 usePaletteEntries 登记的；
 * 这个窗口现在做不了的不列，禁用的排在最后；
 * 快捷键、菜单里的“命令面板”都打开它，再按一次关上。用过的记到本机
 */
export function AppPalette({
  files,
  commands = [],
  settings = [],
  suggested = [],
  without = [],
  defaultOpen = false,
  defaultQuery,
}: AppPaletteProps) {
  const platform = usePlatform();
  const { states, run } = useCommandList();
  const shortcutOf = useShortcutOf();
  const [open, setOpen] = useState(defaultOpen);
  const entries = usePaletteList(open);
  const [query, setQuery] = useState(defaultQuery);
  const [recent, setRecent] = useRemembered("palette-recent", suggested, isList);

  const change = (next: boolean) => {
    setOpen(next);
    if (next) setQuery(undefined);
  };
  useCommands({ palette: () => change(true) });
  useShortcut(shortcutOf("palette"), () => change(false), {
    disabled: !open,
    inDialog: true,
  });

  const ready = (label: string, items: readonly CommandItem[]): CommandGroup => ({
    label,
    items: items.map((item) => ({
      ...item,
      onSelect: () => {
        setRecent([item.value, ...recent.filter((one) => one !== item.value)].slice(0, RECENT));
        item.onSelect?.();
      },
    })),
  });
  // 两条命令用同一组键时，归这一处登记的：开着标签时 ⌘W 关的是标签，不是窗口
  const keys = new Set(entries.flatMap(({ shortcut = [] }) => shortcut));
  const listed = COMMAND_IDS.filter(isListed).flatMap((id): CommandItem[] => {
    const state = states[id];
    if (!state || without.includes(id)) return [];
    const shortcut = shortcutOf(id);
    return [
      {
        value: paletteCommand(id),
        label: state.label ?? commandLabel(id, platform),
        detail: state.checked === undefined ? undefined : state.checked ? "已打开" : "已关掉",
        icon: commandOf(id).icon,
        shortcut: shortcut && !keys.has(shortcut) ? shortcut : undefined,
        keywords: SPELLED[id],
        disabled: state.disabled,
        onSelect: () => run(id),
      },
    ];
  });
  const others = entries.map(({ key, ...entry }) => ({ ...entry, value: `entry:${key}` }));
  // 关着时不用算
  const all = open
    ? [
        ready("文件", files),
        ready("命令", [...commands, ...listed, ...others]),
        ready("设置", settings),
      ]
    : [];
  const every = new Map(all.flatMap(({ items }) => items.map((item) => [item.value, item])));
  const used = recent.flatMap((value) => every.get(value) ?? []);

  return (
    <CommandPalette
      open={open}
      onOpenChange={change}
      defaultQuery={query}
      groups={used.length > 0 ? [{ label: "最近使用", items: used }] : all.slice(1, 2)}
      all={all}
    />
  );
}
