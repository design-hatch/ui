import {
  AppWindow,
  Copy,
  FilePlus,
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
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { MenuCheck, MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import type { IconComponent } from "@/components/ui/lib";
import { type Platform, usePlatform } from "@/components/ui/platform";
import type { Shortcut } from "@/components/ui/shortcut";
import { type KeyCommand, useShortcuts } from "@/components/ui/use-shortcut";

type About = {
  /** 两个系统叫法不同的写成对象 */
  label: string | Record<Platform, string>;
  icon?: IconComponent;
  shortcut?: Shortcut;
  danger?: boolean;
  /** 按键由列表、输入框自己接，这里只写出来：在别处按回车不是重命名，输入框里的 ⌘C 归浏览器 */
  own?: boolean;
};

/** 应用里能做的事。快捷键、菜单、命令面板和文字提示都从这里取，一组键只给一个命令 */
const COMMANDS = {
  new: { label: "新建文档", icon: FilePlus, shortcut: "mod+n" },
  "new-folder": { label: "新建文件夹", icon: FolderPlus, shortcut: "mod+shift+n" },
  "new-window": { label: "新建窗口", icon: AppWindow, shortcut: "mod+alt+n" },
  open: { label: "打开", icon: FolderOpen, shortcut: "mod+o", own: true },
  "open-window": { label: "在新窗口打开", icon: AppWindow, shortcut: "mod+alt+o" },
  save: { label: "保存", shortcut: "mod+s" },
  "save-as": { label: "另存为…", shortcut: "mod+shift+s" },
  close: { label: "关闭窗口", shortcut: "mod+w" },
  undo: { label: "撤销", shortcut: "mod+z", own: true },
  redo: { label: "重做", shortcut: { mac: "mod+shift+z", windows: "mod+y" }, own: true },
  cut: { label: "剪切", shortcut: "mod+x", own: true },
  copy: { label: "复制", shortcut: "mod+c", own: true },
  paste: { label: "粘贴", shortcut: "mod+v", own: true },
  "select-all": { label: "全选", shortcut: "mod+a", own: true },
  find: { label: "查找", shortcut: "mod+f" },
  rename: { label: "重命名", icon: Pencil, shortcut: { mac: "enter", windows: "f2" }, own: true },
  duplicate: { label: "创建副本", icon: Copy, shortcut: "mod+d" },
  info: { label: "显示简介", icon: Info, shortcut: "mod+i" },
  delete: {
    label: "删除",
    icon: Trash2,
    shortcut: { mac: "mod+backspace", windows: "delete" },
    danger: true,
    own: true,
  },
  sidebar: { label: "显示侧边栏", shortcut: "mod+b" },
  inspector: { label: "显示检查器", shortcut: "mod+alt+i" },
  "status-bar": { label: "显示状态栏" },
  "zoom-in": { label: "放大", shortcut: "mod++" },
  "zoom-out": { label: "缩小", shortcut: "mod+-" },
  "full-screen": {
    label: { mac: "进入全屏幕", windows: "进入全屏" },
    shortcut: { mac: "mod+ctrl+f", windows: "f11" },
  },
  minimize: { label: "最小化", shortcut: { mac: "mod+m" } },
  palette: { label: "命令面板", shortcut: "mod+shift+p" },
  settings: { label: "偏好设置", icon: Settings, shortcut: "mod+," },
  help: { label: "使用说明" },
  update: { label: "检查更新" },
  about: { label: "关于" },
} satisfies Record<string, About>;

export type CommandId = keyof typeof COMMANDS;

/** 名称、图标和快捷键。按钮的文字提示、命令面板用 */
export const commandOf = (id: CommandId): About => COMMANDS[id];
export const commandLabel = (id: CommandId, platform: Platform): string => {
  const { label }: About = COMMANDS[id];
  return typeof label === "string" ? label : label[platform];
};

export type CommandState = {
  /** 能打开和关掉的，例如“显示侧边栏”。菜单里打勾 */
  checked?: boolean;
  disabled?: boolean;
  /** 现在的叫法和平时不一样时写，例如已经全屏时是“退出全屏幕” */
  label?: string;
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

const sameStates = (a: CommandStates, b: CommandStates) => {
  const keys = Object.keys(a) as CommandId[];
  return (
    keys.length === Object.keys(b).length &&
    keys.every((id) => {
      const [one, other] = [a[id], b[id]];
      return (
        other &&
        one?.checked === other.checked &&
        one?.disabled === other.disabled &&
        one?.label === other.label
      );
    })
  );
};

/** 一个窗口的命令：各处把自己能做的登记进来，菜单、快捷键和命令面板从这里取 */
function createCommands(base: RefObject<Actions>) {
  /** 后来的先认，窗口自己的最后 */
  const sources: RefObject<Actions>[] = [base];
  const listeners = new Set<() => void>();
  let states: CommandStates = {};
  /** 打勾、禁用真的变了才通知，每次重画都来看一眼也不要紧 */
  const refresh = () => {
    const next: CommandStates = {};
    for (const { current } of sources)
      for (const [id, action] of entries(current)) {
        const { checked, disabled, label } = full(action);
        next[id] = { checked, disabled, label };
      }
    if (sameStates(states, next)) return;
    states = next;
    for (const listener of listeners) listener();
  };
  return {
    refresh,
    add(source: RefObject<Actions>) {
      sources.push(source);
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
      const action = sources.findLast(({ current }) => current[id])?.current[id];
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
  const states = useSyncExternalStore(commands.subscribe, commands.states, commands.states);
  const keys = useMemo(
    () =>
      (Object.keys(states) as CommandId[]).flatMap((id): KeyCommand[] => {
        const { shortcut, own }: About = COMMANDS[id];
        return shortcut && !own
          ? [{ shortcut, run: () => commands.run(id), disabled: states[id]?.disabled }]
          : [];
      }),
    [states, commands],
  );
  useShortcuts(keys);
  return <CommandsContext value={commands}>{children}</CommandsContext>;
}

/** 登记这一处能做的事，离开时自动撤掉。例如有选中的几行时才有“删除” */
export function useCommands(actions: Actions) {
  const commands = useContext(CommandsContext);
  const latest = useRef(actions);
  useLayoutEffect(() => {
    latest.current = actions;
    commands?.refresh();
  });
  useLayoutEffect(() => commands?.add(latest), [commands]);
}

const never = () => () => {};
const NONE: CommandStates = {};
const noStates = () => NONE;

/** 现在能做的命令和怎么执行。命令面板、窗口外面的系统菜单栏用 */
export function useCommandList(): { states: CommandStates; run: (id: CommandId) => void } {
  const commands = useContext(CommandsContext);
  const read = commands?.states ?? noStates;
  const states = useSyncExternalStore(commands?.subscribe ?? never, read, read);
  return { states, run: (id) => commands?.run(id) };
}

/** 菜单里的几组命令，组和组之间画一条线 */
export function CommandItems({
  groups,
  actions,
  icons = false,
}: {
  /** 不是命令的写成元素，例如带下级的“分享到” */
  groups: readonly (readonly (CommandId | ReactElement)[])[];
  /** 只管这个菜单，例如右键菜单里的“打开”是打开选中的那几个。不传时是整个窗口的 */
  actions?: Actions;
  /** 右键菜单、按钮的菜单有图标；应用菜单和系统的一样，没有 */
  icons?: boolean;
}) {
  const platform = usePlatform();
  const { states, run } = useCommandList();
  return groups.map((items, index) => (
    // 组的先后不会变
    <Fragment key={index}>
      {index > 0 && <MenuDivider />}
      {items.map((id) => {
        if (typeof id !== "string") return id;
        const { icon, shortcut, danger }: About = COMMANDS[id];
        const own = actions?.[id];
        const state = actions ? own && full(own) : states[id];
        const select = () => (own ? full(own).run() : run(id));
        const common = { shortcut, disabled: !state || state.disabled };
        const label = state?.label ?? commandLabel(id, platform);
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

const FILE = [["new", "new-folder", "new-window"], ["open", "save", "save-as"], ["close"]] as const;
const EDIT = [["undo", "redo"], ["cut", "copy", "paste", "select-all"], ["find"]] as const;
const VIEW = [
  ["sidebar", "inspector", "status-bar"],
  ["zoom-in", "zoom-out"],
  ["full-screen"],
] as const;

/**
 * 应用菜单里有哪些，全部功能都放进来，方便查找和记快捷键。Windows 画在标题栏下面，括号里是访问键；
 * macOS 由系统画在屏幕顶部，用外壳的接口照这份设置
 */
export const APP_MENUS: Record<Platform, readonly AppMenu[]> = {
  mac: [
    { label: "文件", groups: FILE },
    { label: "编辑", groups: EDIT },
    { label: "显示", groups: VIEW },
    { label: "窗口", groups: [["minimize"], ["palette"]] },
    { label: "帮助", groups: [["help"]] },
  ],
  windows: [
    { label: "文件(F)", groups: [...FILE.slice(0, 2), ["settings"], ["close"]] },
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
