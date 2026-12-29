"use client";

import { type DragEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cx } from "@/components/ui/lib";
import { edgeSpeed } from "@/components/ui/parts/drag-edge";
import { foldersIn } from "@/components/ui/parts/drop-zones";

export type ItemDragOptions = {
  /** 写一样的几处能互相拖 */
  scope: string;
  mac: boolean;
  /** 放进文件夹。copy 是按着 ⌥ 或 Ctrl 放下的 */
  onMove?: (keys: readonly string[], folder: string, copy: boolean) => void;
  canMove?: (keys: readonly string[], folder: string) => boolean;
  onDropFiles?: (files: File[], folder: string, skipped: readonly string[]) => void;
  /** 在一个文件夹上停了一会儿 */
  onLinger?: (folder: string) => void;
  /** 拖到谁的边上，谁就跟着滚 */
  scrollers: () => readonly Element[];
};

// 拖动条目放进文件夹，也接住从系统里拖到文件夹上的文件。用浏览器自己的拖放，才能拖到别的列表里。
// 能放的那一行写 data-drop-key。

/** 松手之前浏览器不让读拖着的是什么，所以自己记着。只在这一个窗口里有用 */
let dragged: { scope: string; left: () => readonly string[] } | null = null;

const TYPE = "application/x-ui-items";
/** 停这么久，收起的文件夹自动展开 */
const LINGER = 700;
/** 离开了又没说去哪里：这么久没再回来，就是拖到外面去了，或者按了 Esc。单位都是毫秒 */
const GONE = 150;
const NONE: ReadonlySet<string> = new Set();

export function useItemDrag(options: ItemDragOptions) {
  const latest = useRef(options);
  useLayoutEffect(() => {
    latest.current = options;
  });
  /** 正被拖走的 */
  const [keys, setKeys] = useState(NONE);
  /** 从哪一项开始拖的：它没了就收不到拖动结束，要一直画着 */
  const [origin, setOrigin] = useState<string | null>(null);
  /** 停在哪个文件夹上，松手就放进去 */
  const [target, setTarget] = useState<string | null>(null);
  /** 现在停在哪个文件夹上，能不能放。canMove 可能要查一遍整棵树，换了文件夹才再问 */
  const hover = useRef<{ folder: string; allowed: boolean } | null>(null);
  const linger = useRef<ReturnType<typeof setTimeout>>(undefined);
  const quiet = useRef<ReturnType<typeof setTimeout>>(undefined);
  const frame = useRef(0);
  const at = useRef({ x: 0, y: 0 });

  const rest = () => {
    clearTimeout(quiet.current);
    clearTimeout(linger.current);
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    hover.current = null;
  };
  const leave = () => {
    rest();
    setTarget(null);
  };
  useEffect(() => rest, []);

  /** 靠近上下边缘时跟着滚。有的浏览器自己会滚，它滚了就不再加 */
  const follow = () => {
    if (frame.current) return;
    const last = new Map<Element, number>();
    const scroll = () => {
      frame.current = requestAnimationFrame(scroll);
      for (const box of latest.current.scrollers()) {
        const rect = box.getBoundingClientRect();
        const [top, bottom] = [Math.max(rect.top, 0), Math.min(rect.bottom, innerHeight)];
        const speed = edgeSpeed(at.current.y, top, bottom);
        if (speed !== 0 && last.get(box) === box.scrollTop) box.scrollBy(0, speed);
        last.set(box, box.scrollTop);
      }
    };
    scroll();
  };

  /** 拖着的是不是归这里管 */
  const kindOf = (event: DragEvent) => {
    if (dragged) return dragged.scope === options.scope && options.onMove ? "items" : null;
    return options.onDropFiles && event.dataTransfer.types.includes("Files") ? "files" : null;
  };
  const folderOf = (event: DragEvent<HTMLElement>) => {
    const element = event.target instanceof Element ? event.target : null;
    const row = element?.closest<HTMLElement>("[data-drop-key]");
    return row && event.currentTarget.contains(row) ? row.dataset["dropKey"] : undefined;
  };
  const isCopy = (event: DragEvent) => (options.mac ? event.altKey : event.ctrlKey);

  /** 开始拖。label 和一共几项画在光标旁边 */
  const start = (event: DragEvent, { row, key, label, keys: moving, left }: DragStart) => {
    dragged = { scope: options.scope, left };
    event.dataTransfer.effectAllowed = "copyMove";
    event.dataTransfer.setData(TYPE, JSON.stringify(moving));
    showPreview(event.dataTransfer, row, label, moving.length);
    const listening = new AbortController();
    const { signal } = listening;
    const end = () => {
      listening.abort();
      dragged = null;
      setKeys(NONE);
      setOrigin(null);
      leave();
    };
    addEventListener("dragend", end, { signal });
    // 拖着的时候不会有鼠标事件。那一行半路没了，收不到 dragend，靠这两个恢复
    addEventListener("pointermove", end, { signal });
    addEventListener("pointerdown", end, { signal });
    // 马上改样子的话，有的浏览器会当成拖的东西没了
    setTimeout(() => {
      if (signal.aborted) return;
      setKeys(new Set(moving));
      setOrigin(key);
    });
  };

  /** 停到了哪个文件夹上，能放就返回它 */
  const settle = (event: DragEvent<HTMLElement>, kind: "items" | "files") => {
    const folder = folderOf(event);
    if (folder !== hover.current?.folder) {
      clearTimeout(linger.current);
      hover.current = null;
      if (folder !== undefined) {
        const moving = dragged?.left() ?? [];
        const own = moving.includes(folder);
        const allowed = !own && (kind === "files" || (options.canMove?.(moving, folder) ?? true));
        hover.current = { folder, allowed };
        // 停在拖着的文件夹自己上面，不展开它
        if (!own) linger.current = setTimeout(() => latest.current.onLinger?.(folder), LINGER);
      }
    }
    return hover.current?.allowed ? hover.current.folder : null;
  };
  const onDragOver = (event: DragEvent<HTMLElement>) => {
    const kind = kindOf(event);
    if (!kind) return;
    at.current = { x: event.clientX, y: event.clientY };
    clearTimeout(quiet.current);
    follow();
    const folder = settle(event, kind);
    setTarget(folder);
    if (folder === null) return;
    // 接住了，整个窗口的拖放区就让开
    event.preventDefault();
    event.dataTransfer.dropEffect = kind === "files" || isCopy(event) ? "copy" : "move";
  };

  return {
    keys,
    origin,
    target,
    start,
    handlers: {
      onDragEnter: onDragOver,
      onDragOver,
      onDragLeave: (event: DragEvent<HTMLElement>) => {
        // 只是从一行到了另一行的不算
        const to = event.relatedTarget;
        clearTimeout(quiet.current);
        if (!(to instanceof Node)) quiet.current = setTimeout(leave, GONE);
        else if (!event.currentTarget.contains(to)) leave();
      },
      onDrop: (event: DragEvent<HTMLElement>) => {
        const kind = kindOf(event);
        const folder = kind && settle(event, kind);
        const moving = dragged?.left() ?? [];
        leave();
        if (folder === null) return;
        event.preventDefault();
        if (kind === "files") {
          const skipped = foldersIn(event.dataTransfer);
          const files = Array.from(event.dataTransfer.files);
          options.onDropFiles?.(
            files.filter(({ name }) => !skipped.has(name)),
            folder,
            [...skipped],
          );
        } else if (moving.length > 0) options.onMove?.(moving, folder, isCopy(event));
      },
    },
  };
}

type DragStart = {
  /** 从哪一行开始拖的，图标从它里面取 */
  row: HTMLElement;
  key: string;
  label: string;
  /** 一起拖走的 */
  keys: readonly string[];
  /** 拖着的时候别处可能删掉几个，还剩哪些 */
  left: () => readonly string[];
};

/** 影子要留出来的地方，不留会被裁掉 */
const ROOM = 24;
/** 离光标多远 */
const APART = 8;

const make = (className: string, ...children: (Node | string)[]) => {
  const element = document.createElement("span");
  element.className = className;
  element.append(...children);
  return element;
};

/** 这一项的图标：写了 data-icon 的，没有就是第一个，复选框、箭头、按钮里的不算 */
function iconOf(row: HTMLElement, size: number): Element | undefined {
  const found =
    row.querySelector("svg[data-icon], [data-icon] svg") ??
    [...row.querySelectorAll("svg")].find(
      (icon) => !icon.closest("button, [data-toggle], [data-collection-off]"),
    );
  if (!found) return undefined;
  const icon = found.cloneNode(true) as Element;
  icon.setAttribute("width", `${size}`);
  icon.setAttribute("height", `${size}`);
  // 颜色不跟着那一行，它可能正选中
  icon.setAttribute("class", "shrink-0 text-ui-text-secondary");
  return icon;
}

/** 跟着光标的样子：一项是图标和名称，几项是叠起来的三张卡片加数量 */
function showPreview(data: DataTransfer, row: HTMLElement, label: string, count: number) {
  const card = "absolute flex size-10 items-center justify-center rounded-ui-md bg-ui-bg-raised";
  const icon = iconOf(row, count > 1 ? 20 : 16);
  const icons = icon ? [icon] : [];
  const look =
    count > 1
      ? make(
          "relative block size-14",
          make(cx(card, "top-4 left-2 shadow-ui-sm")),
          make(cx(card, "top-3 left-1 shadow-ui-sm")),
          make(cx(card, "top-2 left-0 shadow-ui-md"), ...icons),
          make(
            "absolute top-0 left-8 flex h-4 min-w-4 items-center justify-center rounded-ui-full bg-ui-brand-solid px-1.5 font-ui-number text-ui-2xs font-semibold whitespace-nowrap text-ui-brand-on-solid",
            count > 99 ? "99+" : `${count}`,
          ),
        )
      : make(
          "flex h-7 max-w-60 items-center gap-1.5 rounded-ui-md bg-ui-bg-raised px-2 text-ui-sm whitespace-nowrap text-ui-text-primary shadow-ui-md",
          ...icons,
          make("truncate", label),
        );
  // 要真的在页面上才拍得到，拍完马上拿掉。压在最底下，不会闪一下
  const box = make("pointer-events-none fixed top-0 left-0 -z-50 block p-6", look);
  (row.closest("[data-window]") ?? document.body).append(box);
  data.setDragImage(box, ROOM - APART, ROOM - APART);
  setTimeout(() => box.remove());
}
