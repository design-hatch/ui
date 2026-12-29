import { type CSSProperties, memo } from "react";
import { cx } from "@/components/ui/lib";
import type { FrameLayer, Layer, ShapeLayer, TextLayer } from "./canvas-model";

const alpha = (percent: number) =>
  Math.round((percent / 100) * 255)
    .toString(16)
    .padStart(2, "0");
/** 填充和它的不透明度。只有底色变淡，里面的东西不跟着 */
export const fillOf = ({ fill, opacity }: FrameLayer | ShapeLayer | TextLayer) =>
  `${fill}${alpha(opacity)}`;

/** 文字的样子，画布上看的和改的时候一样 */
export const textStyle = (layer: TextLayer): CSSProperties => ({
  color: fillOf(layer),
  fontSize: layer.fontSize,
  fontWeight: layer.weight,
  lineHeight: layer.fontSize >= 24 ? 1.2 : 1.5,
  textAlign: layer.align,
  whiteSpace: layer.wrap ? "pre-wrap" : "pre",
  overflowWrap: layer.wrap ? "anywhere" : undefined,
});

/**
 * 画布上的一层。颜色是文档的内容，写在图层里，深色外观下也不变。
 * 没有变的不重画，拖一个时别的都不动
 */
export const CanvasLayer = memo(function CanvasLayer({
  layer,
  editing,
}: {
  layer: Layer;
  /** 正在改字的那一层先不画，换成输入框 */
  editing: string | null;
}) {
  if (layer.hidden) return null;
  const { id, name, x: left, y: top, width, height, kind } = layer;
  const box: CSSProperties = {
    left,
    top,
    width,
    height,
  };
  const common = {
    "data-layer": id,
    className: cx(
      "absolute",
      layer.locked && "pointer-events-none",
      kind === "frame" && "overflow-clip shadow-ui-sm",
    ),
  };
  if (kind === "image")
    return (
      <img
        {...common}
        src={layer.src}
        alt={name}
        draggable={false}
        style={{ ...box, borderRadius: layer.radius, objectFit: "cover", maxWidth: "none" }}
      />
    );
  if (kind === "text")
    return (
      <div {...common} style={{ ...box, ...textStyle(layer) }}>
        {id !== editing && layer.text}
      </div>
    );
  if (kind === "frame")
    return (
      <div {...common} style={{ ...box, backgroundColor: fillOf(layer) }}>
        <CanvasLayers layers={layer.children} editing={editing} />
      </div>
    );
  return (
    <div
      {...common}
      style={{
        ...box,
        backgroundColor: fillOf(layer),
        borderRadius: kind === "ellipse" ? "50%" : layer.radius,
      }}
    />
  );
});

/** 排在前面的盖在上面，所以倒着画 */
export const CanvasLayers = ({
  layers,
  editing,
}: {
  layers: readonly Layer[];
  editing: string | null;
}) => layers.toReversed().map((one) => <CanvasLayer key={one.id} layer={one} editing={editing} />);
