import { Redo2, Share2, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ContextMenu } from "@/components/ui/context-menu";
import { Toolbar } from "@/components/ui/toolbar";
import { CanvasMenu, layerEntries } from "./canvas-menu";
import { CanvasTools } from "./canvas-tools";
import { CanvasView } from "./canvas-view";
import { commandOf, useCommands, usePaletteEntries } from "./commands";
import { ContentColumn } from "./content-column";
import type { Canvas } from "./use-canvas";
import type { SaveState } from "./use-canvas-save";

const SAVED: Record<SaveState, string> = {
  saved: "已保存",
  saving: "正在保存…",
  failed: "没有保存，联网后自动重试",
};

export type CanvasPageProps = {
  /** 文档的名称 */
  title: string;
  canvas: Canvas;
  save: SaveState;
  /** ⌘S：不等自动保存，马上存 */
  onSave: () => void;
  onShare: () => void;
  /** 还没做的两样：钢笔、图片 */
  onMore: () => void;
};

/** 画布和它上面的标题行、下面的工具条。图层列表放在侧边栏，属性放在检查器，用同一个 canvas */
export function CanvasPage({ title, canvas, save, onSave, onShare, onMore }: CanvasPageProps) {
  const { canUndo, canRedo, selected } = canvas;
  const none = selected.size === 0;
  useCommands({
    undo: { run: canvas.undo, disabled: !canUndo },
    redo: { run: canvas.redo, disabled: !canRedo },
    cut: { run: canvas.cut, disabled: none },
    copy: { run: canvas.copy, disabled: none },
    paste: { run: canvas.paste, disabled: !canvas.hasClip },
    duplicate: { run: canvas.duplicate, disabled: none },
    delete: { run: canvas.remove, disabled: none },
    "select-all": canvas.selectAll,
    "zoom-in": () => canvas.zoomBy("in"),
    "zoom-out": () => canvas.zoomBy("out"),
    save: onSave,
  });
  usePaletteEntries(layerEntries(canvas).flat());
  return (
    <ContentColumn
      plain
      toolbar={
        <Toolbar
          title={title}
          count={SAVED[save]}
          tools={[
            {
              key: "undo",
              icon: Undo2,
              label: "撤销",
              shortcut: commandOf("undo").shortcut,
              disabled: !canUndo,
              onSelect: canvas.undo,
            },
            {
              key: "redo",
              icon: Redo2,
              label: "重做",
              shortcut: commandOf("redo").shortcut,
              disabled: !canRedo,
              onSelect: canvas.redo,
            },
          ]}
          action={
            <Button size="lg" icon={Share2} onClick={onShare}>
              分享
            </Button>
          }
        />
      }
    >
      <div className="relative min-h-0 flex-1">
        <ContextMenu menu={<CanvasMenu canvas={canvas} />}>
          <div className="contents">
            <CanvasView canvas={canvas} />
          </div>
        </ContextMenu>
        <CanvasTools canvas={canvas} onMore={onMore} className="absolute inset-x-0 bottom-0" />
      </div>
    </ContentColumn>
  );
}
