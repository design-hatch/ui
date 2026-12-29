"use client";

import { type RefObject, useContext, useEffect, useRef, useState } from "react";
import { usePlatform, WindowContext } from "@/components/ui/platform";
import {
  belongsTo,
  type KeyHolder,
  matchesShortcut,
  type Shortcut,
} from "@/components/ui/shortcut";

/** 复选、滑块这些也是 <input>，但写不了字。Monaco 这类编辑器接输入的是写了 role 的 <div> */
const TEXT =
  "textarea, [role=textbox], [contenteditable]:not([contenteditable=false]), input:not([type=range], [type=checkbox], [type=radio], [type=button], [type=submit], [type=reset], [type=color], [type=file], [type=image])";
/** 用回车、空格按的，和下拉里的选项 */
const PRESSED =
  "button, a[href], summary, input, [role=button], [role=link], [role=tab], [role^=menuitem], [role=checkbox], [role=radio], [role=switch], [data-floating] [role=option]";
/** 开着的对话框、命令面板，见 parts/floating.ts 的 modalMark */
const MODAL = "[data-modal][data-open]";

/** 焦点在哪种控件里，它自己要用的键不当快捷键 */
function holderOf(target: Element): KeyHolder | undefined {
  if (target.closest(TEXT)) return "text";
  if (target.closest("select, [role=combobox]")) return "select";
  if (target.closest("input[type=range], [role=slider]")) return "slider";
  return target.closest(PRESSED) ? "button" : undefined;
}

export type ShortcutOptions = {
  /** 写在对话框里的传 true。其他的在对话框开着时不触发，不然会改到底下的内容 */
  inDialog?: boolean;
  /** 只给某个控件用的，例如搜索框，传这个控件。它就在开着的对话框里时照常触发，不用写 inDialog */
  within?: RefObject<Element | null>;
  /** 整个窗口的命令表：别处都不要的键才轮到它 */
  last?: boolean;
};

/** 一条能用按键触发的命令 */
export type KeyCommand = {
  shortcut?: Shortcut;
  run: () => void;
  /** 暂时不接，这个键归别人 */
  disabled?: boolean;
  /** 现在做不了，但这个键还是它的：只拦下，不漏给浏览器和外壳 */
  blocked?: boolean;
  /** 平时由列表自己接的，例如回车是重命名。焦点哪里都不在时才替它接 */
  idle?: boolean;
};

/**
 * 这个键是不是已经有人处理了（调了 preventDefault）。停在点不了的按钮上时不能只看这个，例如加载中的、
 * 退到头的“后退”：Base UI 把 Tab 以外的键全拦下，带 ⌘、Ctrl、Alt 的和功能键其实还没人用
 */
export function isTaken({
  defaultPrevented,
  altKey,
  ctrlKey,
  metaKey,
  key,
  target,
}: KeyboardEvent) {
  const swallowed =
    (altKey || ctrlKey || metaKey || /^F\d/.test(key)) &&
    target instanceof Element &&
    target.matches("[aria-disabled=true]");
  return defaultPrevented && !swallowed;
}

/** 接住了是 true */
type Layer = { at: number; onKeyDown: (event: KeyboardEvent) => boolean };
/** 整页只听一次。后画的先认：文档标签在窗口里面，⌘W 先关标签，没有标签时才轮到关窗口 */
const layers: Layer[] = [];
let drawn = 0;

function listen(event: KeyboardEvent) {
  // 浏览器自动填充时发的按键没有 key；拼音选字的按键归输入法
  if (!event.key || event.isComposing || isTaken(event)) return;
  // 执行的那一条可能让别的登记撤掉，照按下那一刻的走
  for (const { onKeyDown } of [...layers]) if (onKeyDown(event)) return;
}

function addLayer(layer: Layer) {
  if (layers.length === 0) window.addEventListener("keydown", listen);
  layers.push(layer);
  layers.sort((one, other) => other.at - one.at);
  return () => {
    layers.splice(layers.indexOf(layer), 1);
    if (layers.length === 0) window.removeEventListener("keydown", listen);
  };
}

/**
 * 在窗口任何地方按下快捷键时执行，一次登记一整张命令表，前面的先认。几处登记了同一个键时，
 * 后来画的、画在里面的先认。里面的控件已经处理过的（调了 preventDefault）不再执行，
 * 例如光标在正文里时 ⌘B 是加粗，不是收起侧边栏。
 * 正在写字时，打字、复制、撤销、删一行这些键也留给输入框，不用自己让开。
 * 菜单开着时只拦下、不执行：它写的是打开那一刻的内容，不能在它底下换掉
 */
export function useShortcuts(
  commands: readonly KeyCommand[],
  { inDialog = false, within, last = false }: ShortcutOptions = {},
) {
  const platform = usePlatform();
  const container = useContext(WindowContext)?.container;
  const [order] = useState(() => ++drawn);
  const at = last ? 0 : order;
  const latest = useRef(commands);
  useEffect(() => {
    latest.current = commands;
  });
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target instanceof Element ? event.target : document.body;
      // 一页里放了几个窗口：归焦点所在的那一个
      const there = target.closest("[data-window]");
      if (container && there && there !== container.current) return false;
      // Shadow DOM 里的，event.target 是外面那一层
      const [inner] = event.composedPath();
      const holder = holderOf(inner instanceof Element ? inner : target);
      const hit = latest.current.find(
        ({ shortcut, disabled, idle }) =>
          !disabled &&
          (!idle || target === document.body) &&
          matchesShortcut(event, shortcut, platform) &&
          !(holder && belongsTo(holder, shortcut, platform)),
      );
      if (!hit) return false;
      event.preventDefault();
      if (hit.blocked || target.closest("[role=menu]")) return true;
      // 开着对话框时不执行，但要拦下来：漏给外壳的 ⌘W 会把整个窗口关掉
      const dialog = [...(container?.current ?? document).querySelectorAll(MODAL)].at(-1);
      if (dialog && !inDialog && !dialog.contains(within?.current ?? null)) return true;
      // 按住不放只算一次
      if (!event.repeat) hit.run();
      return true;
    };
    return addLayer({ at, onKeyDown });
  }, [at, platform, inDialog, within, container]);
}

/** 只有一个快捷键时用。disabled 时暂时不接 */
export function useShortcut(
  shortcut: Shortcut | undefined,
  run: () => void,
  { disabled, ...options }: ShortcutOptions & { disabled?: boolean } = {},
) {
  useShortcuts([{ shortcut, run, disabled }], options);
}
