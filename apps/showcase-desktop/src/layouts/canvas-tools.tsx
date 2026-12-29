import {
  Circle,
  Frame,
  Hand,
  Image,
  Minus,
  MousePointer2,
  PenTool,
  Plus,
  Square,
  Type,
} from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { cx, focusOuter, layer, layerHover } from "@/components/ui/lib";
import { EditorToolbar, type ToolbarTool } from "@/components/ui/toolbar";
import { useShortcuts } from "@/components/ui/use-shortcut";
import type { Canvas, Tool } from "./use-canvas";

const TOOLS: readonly (Pick<ToolbarTool, "icon" | "label"> & { key: Tool; shortcut: string })[] = [
  { key: "select", icon: MousePointer2, label: "选择", shortcut: "v" },
  { key: "hand", icon: Hand, label: "移动画布", shortcut: "h" },
  { key: "frame", icon: Frame, label: "画框", shortcut: "f" },
  { key: "rect", icon: Square, label: "矩形", shortcut: "r" },
  { key: "ellipse", icon: Circle, label: "圆形", shortcut: "o" },
  { key: "text", icon: Type, label: "文字", shortcut: "t" },
];

/** 画布下面悬浮的工具条：左边换工具，右边缩放 */
export function CanvasTools({
  canvas,
  onMore,
  className,
}: {
  canvas: Canvas;
  /** 还没做的两样：钢笔、图片 */
  onMore: () => void;
  className?: string;
}) {
  const { tool, setTool, view } = canvas;
  const zoom = `${Math.round(view.zoom * 100)}%`;
  useShortcuts([
    ...TOOLS.map(({ key, shortcut }) => ({ shortcut, run: () => setTool(key) })),
    { shortcut: "mod+0", run: () => canvas.zoomTo(1) },
  ]);
  const own = TOOLS.map(({ key, ...rest }): ToolbarTool => ({
    ...rest,
    key,
    selected: tool === key,
    onSelect: () => setTool(key),
  }));
  const pen = { key: "pen", icon: PenTool, label: "钢笔", onSelect: onMore };
  const image = { key: "image", icon: Image, label: "图片", onSelect: onMore };
  return (
    <EditorToolbar
      label="绘图工具"
      className={className}
      groups={[
        { key: "tools", tools: [...own.slice(0, 5), pen, ...own.slice(5), image] },
        {
          key: "zoom",
          content: (
            <div className="flex items-center gap-0.5">
              <IconButton
                icon={Minus}
                label="缩小"
                shortcut="mod+-"
                tooltip="top"
                onClick={() => canvas.zoomBy("out")}
              />
              <button
                type="button"
                aria-label={`缩放 ${zoom}，点一下回到 100%`}
                aria-keyshortcuts="Control+0 Meta+0"
                title="回到 100%"
                onClick={() => canvas.zoomTo(1)}
                className={cx(
                  "h-8 min-w-8 cursor-default rounded-ui-md text-center font-ui-number text-ui-xs text-ui-text-secondary",
                  layer,
                  layerHover,
                  focusOuter,
                )}
              >
                {zoom}
              </button>
              <IconButton
                icon={Plus}
                label="放大"
                shortcut="mod++"
                tooltip="top"
                onClick={() => canvas.zoomBy("in")}
              />
            </div>
          ),
        },
      ]}
    />
  );
}
