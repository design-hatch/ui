import { Circle, EyeOff, Frame, Image, Lock, Square, Type } from "lucide-react";
import { useMemo, useState } from "react";
import { ContextMenu } from "@/components/ui/context-menu";
import type { IconComponent } from "@/components/ui/lib";
import { Tree, type TreeNode } from "@/components/ui/tree";
import { CanvasMenu } from "./canvas-menu";
import type { Layer, Layers } from "./canvas-model";
import type { Canvas } from "./use-canvas";

const ICONS: Record<Layer["kind"], IconComponent> = {
  frame: Frame,
  rect: Square,
  ellipse: Circle,
  text: Type,
  image: Image,
};

/** 名称和层级没变的沿用 before 里的那一份：拖动时每一帧都有新的位置，列表不用跟着重算 */
function toNodes(layers: Layers, before: readonly TreeNode[] = []): readonly TreeNode[] {
  const nodes = layers.map((layer, index): TreeNode => {
    const old = before[index];
    const same = old?.key === layer.id ? old : undefined;
    const children =
      layer.kind === "frame" ? toNodes(layer.children, same?.children ?? undefined) : undefined;
    return same && same.label === layer.name && same.children === children
      ? same
      : {
          key: layer.id,
          label: layer.name,
          icon: ICONS[layer.kind],
          ...(children && { children }),
        };
  });
  const kept = nodes.length === before.length && nodes.every((node, at) => node === before[at]);
  return kept ? before : nodes;
}

/** 图层列表：和画布选中的是同一批。藏起来的、锁住的在行尾有图标，点一下恢复 */
export function CanvasLayerTree({ canvas }: { canvas: Canvas }) {
  const { layers, placed, selected, change } = canvas;
  const [nodes, setNodes] = useState(() => toNodes(layers));
  const now = toNodes(layers, nodes);
  if (now !== nodes) setNodes(now);
  const byId = useMemo(() => new Map(placed.map((one) => [one.layer.id, one])), [placed]);
  return (
    <ContextMenu menu={<CanvasMenu canvas={canvas} />}>
      <Tree
        label="图层"
        multiple
        plainNames
        nodes={nodes}
        expanded={canvas.expanded}
        onExpandedChange={canvas.setExpanded}
        selected={selected}
        onSelectedChange={(next) => {
          canvas.select(next);
          const added = [...next].filter((id) => !selected.has(id));
          const one = byId.get(added.at(-1) ?? "");
          if (one) canvas.reveal(one.box);
        }}
        onDelete={canvas.remove}
        onRename={(id, name) => {
          change(new Set([id]), (layer) => ({ ...layer, name }));
        }}
        end={({ key, label }, active) => {
          const layer = byId.get(key)?.layer;
          const patch = (next: Partial<Layer>) => () =>
            change(new Set([key]), (now) => ({ ...now, ...next }) as Layer);
          return (
            (layer?.hidden || layer?.locked) && (
              <>
                {layer.locked && (
                  <RowButton
                    icon={Lock}
                    label={`解锁${label}`}
                    active={active}
                    onClick={patch({ locked: false })}
                  />
                )}
                {layer.hidden && (
                  <RowButton
                    icon={EyeOff}
                    label={`显示${label}`}
                    active={active}
                    onClick={patch({ hidden: false })}
                  />
                )}
              </>
            )
          );
        }}
      />
    </ContextMenu>
  );
}

const RowButton = ({
  icon: Icon,
  label,
  active,
  onClick,
}: {
  icon: IconComponent;
  label: string;
  /** 键盘停在这一行：只有它能用 Tab 走到 */
  active: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    tabIndex={active ? 0 : -1}
    onClick={onClick}
    className="flex size-5 cursor-default items-center justify-center rounded-ui-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current"
  >
    <Icon size={14} />
  </button>
);
