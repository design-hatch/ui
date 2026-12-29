import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useId,
  useState,
  useSyncExternalStore,
} from "react";
import { WindowContext } from "@/components/ui/platform";
import { Splitter } from "@/components/ui/splitter";
import { paneMax, type PaneWidths } from "./pane-widths";
import type { Store } from "./store";
import { useRemembered } from "./use-remembered";

/** 侧边栏现在多宽，由 AppWindow 提供。右边的几栏看它还能放多宽 */
export const SidebarWidthContext = createContext<Store<number> | null>(null);

/** 这一栏现在最宽能到多少，只在这个数变了时重画 */
function usePaneMax(widths: PaneWidths, rest: number): number {
  const info = useContext(WindowContext);
  const sidebar = useContext(SidebarWidthContext);
  const watch = useCallback(
    (listener: () => void) => {
      const stops = [info?.onResize(listener), sidebar?.subscribe(listener)];
      return () => {
        for (const stop of stops) stop?.();
      };
    },
    [info, sidebar],
  );
  const read = () =>
    paneMax(widths, { window: info?.width() ?? innerWidth, sidebar: sidebar?.get(), rest });
  return useSyncExternalStore(watch, read, () => widths[2]);
}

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
 * 拖的时候只重画这一栏，旁边的内容自己让；窗口不够宽时这一栏先让，旁边至少留 rest
 */
export function ResizablePane({
  name,
  label,
  widths,
  rest,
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
  /** 旁边的内容最少要留多宽，见 pane-widths.ts */
  rest: number;
  /** 这一栏在拖拽条的哪一边：侧边栏、列表是 start，检查器是 end */
  side?: "start" | "end";
  /** 现在不能拖，例如收成了图标栏。拖拽条不画，中间的缝还在 */
  fixed?: boolean;
  /** 窗口窄，先压到最窄，这时也不能拖。记着的宽度不变，窗口变宽就回去 */
  squeezed?: boolean;
  children: (size: PaneSize) => ReactNode;
}) {
  const [min, normal] = widths;
  const max = usePaneMax(widths, rest);
  const [saved, save] = useRemembered(`width-${name}`, normal, within(widths));
  const [live, setLive] = useState<number>();
  const width = squeezed ? min : Math.min(live ?? saved, max);
  const id = `${useId()}pane-${name}`;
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
