import {
  AppWindow,
  Copy,
  Download,
  FilePlus,
  FolderInput,
  FolderOpen,
  FolderPlus,
  Info,
  Pencil,
  Settings,
  Trash2,
} from "lucide-react";
import {
  createContext,
  Fragment,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { MenuCheck, MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import type { IconComponent } from "@/components/ui/lib";
import { type Platform, usePlatform } from "@/components/ui/platform";
import type { Shortcut } from "@/components/ui/shortcut";
import { createStore } from "./store";

type About = {
  /** 两个系统叫法不同的写成对象 */
  label: string | Record<Platform, string>;
  icon?: IconComponent;
  shortcut?: Shortcut;
  danger?: boolean;
  /**
   * 按键归谁。不写的归窗口：现在做不了时也拦下，不漏给浏览器和外壳，例如 ⌘S。
   * list 由列表自己接，在别处按回车不是重命名；shared 是输入框、浏览器和外壳平时自己管的，
   * 有地方登记了才接过来，例如 ⌘A；system 归系统，这里只写出来
   */
  keys?: "list" | "shared" | "system";
  /** Windows 菜单里的访问键，同一个菜单里不能重复 */
  access?: string;
  /** macOS 的应用菜单照系统的习惯，叫法和按钮上的不一样时写 */
  macMenu?: string;
};

/** 应用里能做的事。快捷键、菜单、命令面板和文字提示都从这里取，一组键只给一个命令 */
const COMMANDS = {
  new: { label: "新建文档", icon: FilePlus, shortcut: "mod+n", access: "N" },
  "new-folder": {
    label: "新建文件夹",
    icon: FolderPlus,
    shortcut: "mod+shift+n",
    access: "F",
  },
  "new-window": { label: "新建窗口", icon: AppWindow, shortcut: "mod+alt+n", access: "W" },
  open: { label: "打开", icon: FolderOpen, shortcut: "mod+o", access: "O" },
  "open-window": { label: "在新窗口打开", icon: AppWindow, shortcut: "mod+alt+o" },
  save: { label: "保存", shortcut: "mod+s", access: "S" },
  "save-as": { label: "另存为…", shortcut: "mod+shift+s", access: "A" },
  export: { label: "导出", icon: Download, access: "E" },
  close: { label: "关闭窗口", shortcut: "mod+w", keys: "shared", access: "C" },
  undo: { label: "撤销", shortcut: "mod+z", keys: "shared", access: "U" },
  redo: {
    label: "重做",
    shortcut: { mac: "mod+shift+z", windows: "mod+y" },
    keys: "shared",
    access: "R",
  },
  cut: { label: "剪切", shortcut: "mod+x", keys: "shared", access: "T" },
  copy: { label: "复制", shortcut: "mod+c", keys: "shared", access: "C" },
  paste: { label: "粘贴", shortcut: "mod+v", keys: "shared", access: "P" },
  "select-all": { label: "全选", shortcut: "mod+a", keys: "shared", access: "A" },
  find: { label: "查找", shortcut: "mod+f", access: "F" },
  rename: {
    label: "重命名",
    icon: Pencil,
    shortcut: { mac: "enter", windows: "f2" },
    keys: "list",
  },
  duplicate: { label: "创建副本", icon: Copy, shortcut: "mod+d" },
  move: { label: "移动到…", icon: FolderInput },
  info: { label: "显示简介", icon: Info, shortcut: "mod+i" },
  delete: {
    label: "删除",
    icon: Trash2,
    shortcut: { mac: "mod+backspace", windows: "delete" },
    danger: true,
    keys: "list",
  },
  sidebar: { label: "显示侧边栏", shortcut: "mod+b", access: "S" },
  inspector: { label: "显示检查器", shortcut: "mod+alt+i", access: "I" },
  "status-bar": { label: "显示状态栏", access: "B" },
  "zoom-in": { label: "放大", shortcut: "mod++", keys: "shared", access: "Z" },
  "zoom-out": { label: "缩小", shortcut: "mod+-", keys: "shared", access: "O" },
  "full-screen": {
    label: { mac: "进入全屏幕", windows: "进入全屏" },
    shortcut: { mac: "mod+ctrl+f", windows: "f11" },
    keys: "shared",
    access: "F",
  },
  minimize: { label: "最小化", shortcut: { mac: "mod+m" }, keys: "shared" },
  palette: { label: "命令面板", shortcut: "mod+shift+p", access: "P" },
  settings: {
    label: "偏好设置",
    icon: Settings,
    shortcut: "mod+,",
    access: "P",
    macMenu: "偏好设置…",
  },
  help: { label: "使用说明", access: "H" },
  update: { label: "检查更新", access: "U", macMenu: "检查更新…" },
  about: { label: "关于", access: "A", macMenu: "关于应用名" },
  hide: { label: "隐藏应用名", shortcut: { mac: "mod+h" }, keys: "system" },
  "hide-others": { label: "隐藏其他", shortcut: { mac: "mod+alt+h" }, keys: "system" },
  "show-all": { label: "全部显示" },
  // Windows 上不写 Alt+F4：那是系统管的，关的只是当前这个窗口
  quit: {
    label: "退出",
    shortcut: { mac: "mod+q" },
    keys: "system",
    access: "X",
    macMenu: "退出应用名",
  },
} satisfies Record<string, About>;

export type CommandId = keyof typeof COMMANDS;
export const COMMAND_IDS = Object.keys(COMMANDS) as readonly CommandId[];

/** 名称、图标和本来的快捷键。现在是哪组键用 useShortcutOf 取，用户可能改过 */
export const commandOf = (id: CommandId): About => COMMANDS[id];

/**
 * 不在命令表里、只在一处接的几组键。录快捷键时也要和它们比，不然会录成同一组。
 * 单键不用写：全局的快捷键至少带一个 ⌘ 或 Ctrl
 */
export const OTHER_KEYS: readonly { label: string; shortcut: Shortcut }[] = [
  { label: "后退", shortcut: { mac: "mod+[", windows: "alt+left" } },
  { label: "前进", shortcut: { mac: "mod+]", windows: "alt+right" } },
  { label: "下一个标签", shortcut: "ctrl+tab" },
  { label: "上一个标签", shortcut: "ctrl+shift+tab" },
  { label: "下划线", shortcut: "mod+u" },
  { label: "删除线", shortcut: "mod+shift+x" },
  { label: "有序列表", shortcut: "mod+shift+7" },
  { label: "无序列表", shortcut: "mod+shift+8" },
  { label: "待办列表", shortcut: "mod+shift+9" },
  { label: "回到 100%", shortcut: "mod+0" },
  ...Array.from({ length: 9 }, (_, index) => ({
    label: `切换到第 ${index + 1} 个会话`,
    shortcut: `mod+${index + 1}`,
  })),
];

type Keys = Readonly<Partial<Record<CommandId, Shortcut | undefined>>>;
const changedKeys = createStore<Keys>({});
/** 用户在偏好设置里改了几条，undefined 是不要快捷键。马上管用；存到哪里、几个窗口怎么同步由项目定 */
export const changeShortcuts = (keys: Keys) => changedKeys.set({ ...changedKeys.get(), ...keys });
/** 一条命令现在是哪组键。按键、菜单、命令面板和文字提示都从这里取，改了一起变 */
export function useShortcutOf(): (id: CommandId) => Shortcut | undefined {
  const keys = useSyncExternalStore(changedKeys.subscribe, changedKeys.get, changedKeys.get);
  return (id) => (id in keys ? keys[id] : commandOf(id).shortcut);
}

export const commandLabel = (id: CommandId, platform: Platform): string => {
  const { label }: About = COMMANDS[id];
  return typeof label === "string" ? label : label[platform];
};
/** 应用菜单里的叫法。Windows 的最后带访问键，写在省略号前面：“另存为(A)…”。now 是现在的叫法 */
export const menuLabel = (id: CommandId, platform: Platform, now?: string): string => {
  const { access, macMenu }: About = COMMANDS[id];
  if (platform === "mac") return now ?? macMenu ?? commandLabel(id, platform);
  const label = now ?? commandLabel(id, platform);
  return access ? label.replace(/…?$/, `(${access})$&`) : label;
};

export type CommandState = {
  /** 能打开和关掉的，例如“显示侧边栏”。菜单里打勾 */
  checked?: boolean;
  disabled?: boolean;
  /** 现在的叫法和平时不一样时写，例如已经全屏时是“退出全屏幕” */
  label?: string;
  /** 作用在光标所在的输入框上，例如“粘贴”。对话框开着时，系统菜单栏里只剩这样的能用 */
  inField?: boolean;
};
type FullAction = CommandState & { run: () => void };
/** 一条命令现在怎么做 */
export type Action = (() => void) | FullAction;
export type Actions = Partial<Record<CommandId, Action>>;
/** 现在能做的命令。没有的就是这个窗口现在做不了，菜单里置灰不隐藏，位置才不会变 */
export type CommandStates = Partial<Record<CommandId, CommandState>>;

const full = (action: Action): FullAction =>
  typeof action === "function" ? { run: action } : action;
/** 值是 undefined 的当没有，外面可以直接写 { close: onClose } */
const entries = (actions: Actions) =>
  (Object.entries(actions) as [CommandId, Action | undefined][]).flatMap(([id, action]) =>
    action ? [[id, action] as const] : [],
  );

const STATE = ["checked", "disabled", "label", "inField"] as const;
const sameStates = (a: CommandStates, b: CommandStates) => {
  const ids = Object.keys(a) as CommandId[];
  return (
    ids.length === Object.keys(b).length &&
    ids.every((id) => b[id] && STATE.every((what) => a[id]?.[what] === b[id]?.[what]))
  );
};

/**
 * 只列进命令面板的一条，例如粗体、分屏：应用菜单里没有，按键由做它的那一处接，这里只写出来。
 * 和按钮、菜单用同一份数据
 */
export type PaletteEntry = {
  /** 一个窗口里不重复 */
  key: string;
  /** 单独看也要看得懂，例如“插入图片”，不只写“图片” */
  label: string;
  icon?: IconComponent;
  shortcut?: Shortcut;
  /** 用拼音也搜得到：全拼和每个字的第一个字母 */
  keywords?: string;
  disabled?: boolean;
  onSelect: () => void;
};

/** 哪一处登记的。at 大的先认，窗口自己的是 0 */
type Source = { at: number; actions: RefObject<Actions> };

/** 一个窗口的命令：各处把自己能做的登记进来，菜单、快捷键和命令面板从这里取 */
function createCommands(base: RefObject<Actions>) {
  const sources: Source[] = [{ at: 0, actions: base }];
  const listeners = new Set<() => void>();
  let states: CommandStates = {};
  /** 打勾、禁用真的变了才通知，每次重画都来看一眼也不要紧 */
  const refresh = () => {
    const next: CommandStates = {};
    for (const { actions } of sources)
      for (const [id, action] of entries(actions.current)) {
        const { checked, disabled, label, inField } = full(action);
        next[id] = { checked, disabled, label, inField };
      }
    if (sameStates(states, next)) return;
    states = next;
    for (const listener of listeners) listener();
  };
  const lists: RefObject<readonly PaletteEntry[]>[] = [];
  const listed = createStore<readonly PaletteEntry[]>([]);
  const relist = () => listed.set(lists.flatMap(({ current }) => current));
  return {
    /** 只进命令面板的那些 */
    listed,
    relist,
    addList(list: RefObject<readonly PaletteEntry[]>) {
      lists.push(list);
      relist();
      return () => {
        lists.splice(lists.indexOf(list), 1);
        relist();
      };
    },
    refresh,
    add(source: Source) {
      sources.push(source);
      sources.sort((one, other) => one.at - other.at);
      refresh();
      return () => {
        sources.splice(sources.indexOf(source), 1);
        refresh();
      };
    },
    states: () => states,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    run(id: CommandId) {
      const action = sources.findLast(({ actions }) => actions.current[id])?.actions.current[id];
      if (action && !full(action).disabled) full(action).run();
    },
  };
}

type Commands = ReturnType<typeof createCommands>;
const CommandsContext = createContext<Commands | null>(null);

/** 包住一个窗口。actions 是窗口自己能做的，里面的页面用 useCommands 再加，同一条以页面的为准 */
export function CommandScope({ actions, children }: { actions: Actions; children: ReactNode }) {
  const latest = useRef(actions);
  const [commands] = useState(() => createCommands(latest));
  useLayoutEffect(() => {
    latest.current = actions;
    commands.refresh();
  });
  return <CommandsContext value={commands}>{children}</CommandsContext>;
}

let drawn = 0;

/**
 * 登记这一处能做的事，离开时自动撤掉。例如有选中的几行时才有“删除”。
 * 几处登记了同一条时，后来画的、画在里面的先认；first 是排在所有人前面
 */
export function useCommands(actions: Actions, first = false) {
  const commands = useContext(CommandsContext);
  const [order] = useState(() => ++drawn);
  const at = first ? Infinity : order;
  const latest = useRef(actions);
  useLayoutEffect(() => {
    latest.current = actions;
    commands?.refresh();
  });
  useLayoutEffect(() => commands?.add({ at, actions: latest }), [commands, at]);
}

/** 登记只进命令面板的几条，离开时自动撤掉。现在做不了的传空的 [] */
export function usePaletteEntries(entries: readonly PaletteEntry[]) {
  const commands = useContext(CommandsContext);
  const latest = useRef(entries);
  useLayoutEffect(() => {
    latest.current = entries;
    commands?.relist();
  });
  useLayoutEffect(() => commands?.addList(latest), [commands]);
}

const never = () => () => {};
const NOTHING: readonly PaletteEntry[] = [];
const nothing = () => NOTHING;

/** 命令面板用。关着时不用跟着变 */
export function usePaletteList(open: boolean): readonly PaletteEntry[] {
  const listed = useContext(CommandsContext)?.listed;
  const read = (open && listed?.get) || nothing;
  return useSyncExternalStore((open && listed?.subscribe) || never, read, read);
}

const NONE: CommandStates = {};
const noStates = () => NONE;

/** 现在能做的命令和怎么执行。命令面板、窗口外面的系统菜单栏用 */
export function useCommandList(): { states: CommandStates; run: (id: CommandId) => void } {
  const commands = useContext(CommandsContext);
  const read = commands?.states ?? noStates;
  const states = useSyncExternalStore(commands?.subscribe ?? never, read, read);
  return { states, run: (id) => commands?.run(id) };
}

/** 按钮上用的：和菜单里的同一条一起变灰，点了做同一件事 */
export function useCommand(id: CommandId): { disabled: boolean; onClick: () => void } {
  const commands = useContext(CommandsContext);
  const isOff = () => {
    const state = commands?.states()[id];
    return !state || !!state.disabled;
  };
  const disabled = useSyncExternalStore(commands?.subscribe ?? never, isOff, isOff);
  return { disabled, onClick: () => commands?.run(id) };
}

/** 菜单里的几组命令，组和组之间画一条线 */
export function CommandItems({
  groups,
  actions,
  icons = false,
  inMenuBar = false,
}: {
  /** 不是命令的写成元素，例如带下级的“分享到” */
  groups: readonly (readonly (CommandId | ReactElement)[])[];
  /** 只管这个菜单，例如右键菜单里的“打开”是打开选中的那几个。不传时是整个窗口的 */
  actions?: Actions;
  /** 右键菜单、按钮的菜单有图标；应用菜单和系统的一样，没有 */
  icons?: boolean;
  /** 放在应用菜单里的，名称带访问键 */
  inMenuBar?: boolean;
}) {
  const platform = usePlatform();
  const { states, run } = useCommandList();
  const shortcutOf = useShortcutOf();
  return groups.map((items, index) => (
    // 组的先后不会变
    <Fragment key={index}>
      {index > 0 && <MenuDivider />}
      {items.map((id) => {
        if (typeof id !== "string") return id;
        const { icon, danger }: About = COMMANDS[id];
        const shortcut = shortcutOf(id);
        const own = actions?.[id];
        const state = actions ? own && full(own) : states[id];
        const select = () => (own ? full(own).run() : run(id));
        const common = { shortcut, disabled: !state || state.disabled };
        const label = inMenuBar
          ? menuLabel(id, platform, state?.label)
          : (state?.label ?? commandLabel(id, platform));
        return state?.checked === undefined ? (
          <MenuItem
            key={id}
            icon={icons ? icon : undefined}
            danger={icons && danger}
            onSelect={select}
            {...common}
          >
            {label}
          </MenuItem>
        ) : (
          <MenuCheck key={id} checked={state.checked} onCheckedChange={select} {...common}>
            {label}
          </MenuCheck>
        );
      })}
    </Fragment>
  ));
}

type AppMenu = { label: string; groups: readonly (readonly CommandId[])[] };

const FILE = [
  ["new-window", "new", "new-folder", "open"],
  ["save", "save-as", "export"],
] as const;
const EDIT = [["undo", "redo"], ["cut", "copy", "paste", "select-all"], ["find"]] as const;
const VIEW = [
  ["sidebar", "inspector", "status-bar"],
  ["zoom-in", "zoom-out"],
  ["full-screen"],
] as const;

/**
 * 应用菜单里有哪些，全部功能都放进来，方便查找和记快捷键。Windows 画在标题栏下面，括号里是访问键；
 * macOS 由系统画在屏幕顶部，用外壳的接口照这份设置：撤销、重做、剪切、复制、粘贴和 system 的几条
 * 用系统自带的，其余的点了把名字发给页面，由 use-system-menu.ts 执行
 */
export const APP_MENUS: Record<Platform, readonly AppMenu[]> = {
  mac: [
    {
      label: "应用名",
      groups: [["about", "update"], ["settings"], ["hide", "hide-others", "show-all"], ["quit"]],
    },
    { label: "文件", groups: [...FILE, ["close"]] },
    { label: "编辑", groups: EDIT },
    { label: "显示", groups: VIEW },
    { label: "窗口", groups: [["minimize"], ["palette"]] },
    { label: "帮助", groups: [["help"]] },
  ],
  windows: [
    { label: "文件(F)", groups: [...FILE, ["settings"], ["close", "quit"]] },
    { label: "编辑(E)", groups: EDIT },
    { label: "查看(V)", groups: VIEW },
    {
      label: "帮助(H)",
      groups: [
        ["help", "palette"],
        ["update", "about"],
      ],
    },
  ],
};
