"use client";

import { type RefObject, useEffect } from "react";
import { isVisible } from "@/components/ui/lib";

/** 正拖在窗口上的文件 */
export type FileDrag = {
  /** 一共几个。有的壳松手前不告诉，这时是 undefined */
  count: number | undefined;
  /** 确定放不了的原因。拿不准时没有，松手以后再查 */
  problem?: Problem;
};

export type Problem = { title: string; reason: string };

export type Zone = {
  box: RefObject<HTMLElement | null>;
  /** 落在哪一块里算它的：拖放区是它自己，盖在内容上的是它盖住的那一块 */
  area: () => Element | null;
  now: () => {
    scope: "window" | "self";
    disabled: boolean;
    look: (drag: DataTransfer) => FileDrag;
  };
  show: (drag: FileDrag | null) => void;
  drop: (files: File[], folders: ReadonlySet<string>) => void;
};

// 一页只听一次，由这里决定交给哪一个拖放区：落在谁里面就给谁，都不在里面就给最后出现的那个，
// 例如对话框里的。落在文件夹上时文件夹自己接住（调了 preventDefault），拖放区都让开。

const zones: Zone[] = [];
let lit: Zone | undefined;
let quiet: ReturnType<typeof setTimeout> | undefined;
/** 从这个窗口里拖起来的：网页里的图片拖动时看起来也像文件 */
let own = false;

/** 这么久没再收到 dragover 就算离开，单位毫秒。旧的 macOS 上 dragleave 分不清是不是真的离开 */
const GONE = 200;

const hasFiles = (event: DragEvent): event is DragEvent & { dataTransfer: DataTransfer } =>
  !own && !!event.dataTransfer?.types.includes("Files");

function light(zone: Zone | undefined, drag?: FileDrag) {
  if (lit !== zone) lit?.show(null);
  lit = zone;
  if (zone && drag) zone.show(drag);
}

/** 看不到的不能接：藏着的标签页里的、开着的对话框后面的 */
function covered({ box: { current: own } }: Zone) {
  if (!own || !isVisible(own) || own.closest("[inert]")) return true;
  const front = [...document.querySelectorAll("[data-modal][data-open]")].at(-1);
  return front !== undefined && !front.contains(own);
}

function zoneAt(target: EventTarget | null): Zone | undefined {
  const free = zones.filter((zone) => !covered(zone));
  const inside = free
    .map((zone) => ({ zone, area: zone.area() }))
    .filter(({ area }) => target instanceof Node && area?.contains(target));
  // 一个套着一个时给最里面的
  const inner = inside.findLast(
    ({ area }) => !inside.some((other) => other.area !== area && area?.contains(other.area)),
  );
  const zone =
    inner?.zone ??
    free.findLast((other) => other.now().scope === "window" && !other.now().disabled);
  return zone?.now().disabled ? undefined : zone;
}

function over(event: DragEvent) {
  if (!hasFiles(event)) return;
  clearTimeout(quiet);
  if (event.defaultPrevented) return light(undefined);
  // 不收的时候也要拦下，不然松手后会离开这一页，直接打开那个文件
  event.preventDefault();
  const zone = zoneAt(event.target);
  const drag = zone?.now().look(event.dataTransfer);
  event.dataTransfer.dropEffect = drag && !drag.problem ? "copy" : "none";
  light(zone, drag);
  quiet = setTimeout(() => light(undefined), GONE);
}

function drop(event: DragEvent) {
  if (!hasFiles(event)) return;
  clearTimeout(quiet);
  light(undefined);
  if (event.defaultPrevented) return;
  event.preventDefault();
  const { files } = event.dataTransfer;
  zoneAt(event.target)?.drop(Array.from(files), foldersIn(event.dataTransfer));
}

/** 拖进来的里面哪些是文件夹，写它们的名称：在 files 里看起来也是一个文件 */
export function foldersIn({ items }: DataTransfer): ReadonlySet<string> {
  const entries = Array.from(items, (item) => item.webkitGetAsEntry());
  return new Set(entries.flatMap((entry) => (entry?.isDirectory ? [entry.name] : [])));
}

function begin() {
  own = true;
  // 拖着的时候不会有 pointermove。拖的东西半路被拿掉时收不到 dragend，靠它恢复
  const end = () => {
    own = false;
    removeEventListener("dragend", end);
    removeEventListener("pointermove", end);
  };
  addEventListener("dragend", end);
  addEventListener("pointermove", end);
}

let users = 0;

function listen() {
  if (users++ === 0) {
    addEventListener("dragstart", begin);
    addEventListener("dragover", over);
    addEventListener("drop", drop);
  }
  return () => {
    if (--users > 0) return;
    clearTimeout(quiet);
    removeEventListener("dragstart", begin);
    removeEventListener("dragover", over);
    removeEventListener("drop", drop);
  };
}

/** 加一个拖放区，返回的函数把它拿掉 */
export function addZone(zone: Zone) {
  const stop = listen();
  zones.push(zone);
  return () => {
    zones.splice(zones.indexOf(zone), 1);
    if (lit === zone) lit = undefined;
    stop();
  };
}

/** 没有拖放区的窗口也要用：文件掉在里面时，浏览器会离开这一页去打开它 */
export const useFilesGuard = () => useEffect(listen, []);
