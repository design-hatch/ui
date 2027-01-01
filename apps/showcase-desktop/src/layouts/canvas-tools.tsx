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
import { IconButton } from "@ui/desktop/icon-button";
import { cx, focusOuter, layer, layerHover } from "@ui/desktop/lib";
import { FloatingBar } from "@ui/desktop/floating-bar";
import type { ToolbarTool } from "@ui/desktop/toolbar";
import { useShortcuts } from "@ui/desktop/use-shortcut";
import { usePaletteEntries } from "./commands";
import type { Canvas, Tool } from "./use-canvas";

type CanvasTool = Pick<ToolbarTool, "icon" | "label"> & {
  key: Tool;
  shortcut: string;
  /** 在命令面板里用拼音搜 */
  spelled: string;
};
const TOOLS: readonly CanvasTool[] = [
  { key: "select", icon: MousePointer2, label: "选择", shortcut: "v", spelled: "xuanze xz" },
  { key: "hand", icon: Hand, label: "移动画布", shortcut: "h", spelled: "yidonghuabu ydhb" },
  { key: "frame", icon: Frame, label: "画框", shortcut: "f", spelled: "huakuang hk" },
  { key: "rect", icon: Square, label: "矩形", shortcut: "r", spelled: "juxing jx" },
  { key: "ellipse", icon: Circle, label: "圆形", shortcut: "o", spelled: "yuanxing yx" },
  { key: "text", icon: Type, label: "文字", shortcut: "t", spelled: "wenzi wz" },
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
  usePaletteEntries([
    ...TOOLS.map(({ key, icon, label, shortcut, spelled }) => ({
      key: `tool-${key}`,
      label: key === "hand" ? label : `${label}工具`,
      icon,
      shortcut,
      keywords: spelled,
      onSelect: () => setTool(key),
    })),
    {
      key: "zoom-100",
      label: "回到 100%",
      shortcut: "mod+0",
      keywords: "huidao hd",
      onSelect: () => canvas.zoomTo(1),
    },
  ]);
  const own = TOOLS.map(({ key, icon, label, shortcut }): ToolbarTool => ({
    key,
    icon,
    label,
    shortcut,
    selected: tool === key,
    onSelect: () => setTool(key),
  }));
  const pen = { key: "pen", icon: PenTool, label: "钢笔", onSelect: onMore };
  const image = { key: "image", icon: Image, label: "图片", onSelect: onMore };
  return (
    <FloatingBar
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
