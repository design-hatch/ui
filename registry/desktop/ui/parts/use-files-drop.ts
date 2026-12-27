"use client";

import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  checkFiles,
  explainRejected,
  type FileRules,
  mayDrop,
  type RejectedFile,
} from "@/components/ui/parts/file-rules";

/** 正拖在窗口上的文件 */
export type FileDrag = {
  /** 一共几个。有的壳松手前不告诉，这时是 undefined */
  count: number | undefined;
  /** 确定放不了的原因。拿不准时没有，松手以后再查 */
  problem?: Problem;
};

type Problem = { title: string; reason: string };

export type FilesDrop = FileRules & {
  /** 一次能不能放几个 */
  multiple?: boolean;
  disabled?: boolean;
  /** window 是整个窗口都能接，self 是只接落在自己上面的 */
  scope?: "window" | "self";
  /** 格式、大小和个数都查过 */
  onSelect: (files: File[]) => void;
  /** 有文件没有收下，message 是写好的一句，可以直接放进轻提示 */
  onReject?: (rejected: RejectedFile[], message: Problem) => void;
};

type Zone = {
  box: RefObject<HTMLElement | null>;
  now: () => {
    scope: "window" | "self";
    disabled: boolean;
    look: (drag: DataTransfer) => FileDrag;
  };
  show: (drag: FileDrag | null) => void;
  drop: (files: File[], folders: ReadonlySet<string>) => void;
};

// 一个窗口只听一次，由它决定交给哪一个拖放区：落在谁里面就给谁，都不在里面就给最后出现的那个，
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

function join(zone: Zone) {
  if (zones.length === 0) {
    addEventListener("dragstart", begin);
    addEventListener("dragover", over);
    addEventListener("drop", drop);
  }
  zones.push(zone);
  return () => {
    zones.splice(zones.indexOf(zone), 1);
    if (lit === zone) lit = undefined;
    if (zones.length > 0) return;
    clearTimeout(quiet);
    removeEventListener("dragstart", begin);
    removeEventListener("dragover", over);
    removeEventListener("drop", drop);
  };
}

/** 松手前知道多少就说多少 */
function look(data: DataTransfer, { accept, multiple = true }: FilesDrop): FileDrag {
  const files = Array.from(data.items).filter((item) => item.kind === "file");
  const count = files.length || undefined;
  if (!multiple && files.length > 1)
    return { count, problem: { title: "一次只能选一个", reason: "请只拖一个文件" } };
  const types = files.map(({ type }) => type);
  if (mayDrop(types, accept)) return { count };
  // 借用松手以后的那句话
  const { rejected } = checkFiles([new File([], "", { type: types[0] })], { accept });
  return { count, problem: explainRejected(rejected, 1) };
}

/**
 * 接住从系统里拖进来、粘贴进来和点开选的文件，检查完再交出去。
 * box 是拖放区自己，drag 是现在拖在上面的，没有就是 null
 */
export function useFilesDrop(box: RefObject<HTMLElement | null>, options: FilesDrop) {
  const [drag, setDrag] = useState<FileDrag | null>(null);
  const [problem, setProblem] = useState<Problem>();

  const take = (files: readonly File[], folders?: ReadonlySet<string>) => {
    if (options.disabled || files.length === 0) return;
    const { accepted, rejected } = checkFiles(files, { ...options, folders });
    const message = explainRejected(rejected, files.length);
    setProblem(message);
    if (accepted.length > 0) options.onSelect(accepted);
    if (message) options.onReject?.(rejected, message);
  };

  const latest = useRef({ options, take });
  useLayoutEffect(() => {
    latest.current = { options, take };
  });
  useEffect(
    () =>
      join({
        box,
        now: () => {
          const { scope = "window", disabled = false } = latest.current.options;
          return {
            scope,
            disabled: disabled || !!box.current?.closest("fieldset:disabled"),
            look: (data) => look(data, latest.current.options),
          };
        },
        // 一直在收 dragover，没有变化时不用重画
        show: (next) =>
          setDrag((last) =>
            last?.count === next?.count &&
            last?.problem?.title === next?.problem?.title &&
            !last === !next
              ? last
              : next,
          ),
        drop: (files, folders) => latest.current.take(files, folders),
      }),
    [box],
  );

  return { drag: options.disabled ? null : drag, problem, take };
}
