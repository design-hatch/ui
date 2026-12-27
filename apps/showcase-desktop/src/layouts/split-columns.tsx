import { type ReactNode, useState } from "react";
import { Splitter } from "@/components/ui/splitter";
import { useRemembered } from "./use-remembered";

/** 最窄、默认、最宽，数字照设计说明 */
export type PaneWidths = readonly [min: number, normal: number, max: number];
export const SIDEBAR: PaneWidths = [200, 208, 280];
export const LIST: PaneWidths = [260, 304, 360];
export const INSPECTOR: PaneWidths = [240, 288, 320];

const within =
  ([min, , max]: PaneWidths) =>
  (value: unknown): value is number =>
    typeof value === "number" && value >= min && value <= max;

export type PaneSize = {
  /** 写在这一栏最外面的元素上，读屏才知道拖拽条调的是谁 */
  id: string;
  width: number;
  /** 正在拖：这时宽度要跟手，不能有过渡 */
  dragging: boolean;
};

/**
 * 能拖宽的一栏和它旁边的拖拽条，放在窗口框、内容这类 gap-3 的一行里。宽度记到本机，双击恢复默认。
 * 拖的时候只重画这一栏，旁边的内容自己让
 */
export function ResizablePane({
  name,
  label,
  widths,
  side = "start",
  fixed = false,
  squeezed = false,
  children,
}: {
  /** 记到本机用的名字，各栏不能重复 */
  name: string;
  /** 拖的是什么，例如“侧边栏宽度” */
  label: string;
  widths: PaneWidths;
  /** 这一栏在拖拽条的哪一边：侧边栏、列表是 start，检查器是 end */
  side?: "start" | "end";
  /** 现在不能拖，例如收成了图标栏。拖拽条不画，中间的缝还在 */
  fixed?: boolean;
  /** 窗口窄，先压到最窄，这时也不能拖。记着的宽度不变，窗口变宽就回去 */
  squeezed?: boolean;
  children: (size: PaneSize) => ReactNode;
}) {
  const [min, normal, max] = widths;
  const [saved, save] = useRemembered(`width-${name}`, normal, within(widths));
  const [live, setLive] = useState<number>();
  const width = squeezed ? min : (live ?? saved);
  const id = `pane-${name}`;
  const pane = children({ id, width, dragging: live !== undefined });
  const splitter = !fixed && !squeezed && (
    <Splitter
      label={label}
      controls={id}
      side={side}
      value={width}
      min={min}
      max={max}
      defaultValue={normal}
      onValueChange={setLive}
      onValueCommitted={(value) => {
        save(value);
        setLive(undefined);
      }}
    />
  );
  return side === "start" ? (
    <>
      {pane}
      {splitter}
    </>
  ) : (
    <>
      {splitter}
      {pane}
    </>
  );
}
