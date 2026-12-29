"use client";

import { type RefObject, useEffect } from "react";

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

/** 对话框开着时，它后面的不能接 */
const covered = ({ box }: Zone) =>
  !box.current || !!box.current.parentElement?.closest("[inert],[aria-hidden=true]");

function zoneAt(target: EventTarget | null): Zone | undefined {
  const free = zones.filter((zone) => !covered(zone));
  const inside = free.filter(({ box }) => target instanceof Node && box.current?.contains(target));
  const zone =
    inside.findLast(
      ({ box }) =>
        !inside.some(
          (other) => box.current !== other.box.current && box.current?.contains(other.box.current),
        ),
    ) ?? free.findLast((other) => other.now().scope === "window" && !other.now().disabled);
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
  const { items, files } = event.dataTransfer;
  // 拖进来的文件夹在 files 里看起来也是一个文件
  const folders = Array.from(items, (item) => item.webkitGetAsEntry())
    .filter((entry) => entry?.isDirectory)
    .map((entry) => entry?.name ?? "");
  zoneAt(event.target)?.drop(Array.from(files), new Set(folders));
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
