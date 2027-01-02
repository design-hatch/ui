import { TextAlignCenter, TextAlignEnd, TextAlignStart } from "lucide-react";
import { ColorField } from "@ui/desktop/color-field";
import type { ColorPanelProps } from "@ui/desktop/color-panel";
import { NumberField } from "@ui/desktop/number-field";
import { InspectorGroup, Inspector, InspectorRow } from "@ui/desktop/inspector";
import { SegmentedControl } from "@ui/desktop/segmented-control";
import { Switch } from "@ui/desktop/switch";
import { TextField } from "@ui/desktop/text-field";
import { InspectorEmpty } from "../components/inspector-empty";
import { type Align, KIND_NAMES, type Layer, shared, type TextLayer } from "./canvas-model";
import type { Canvas } from "./use-canvas";
import { useOnLeave } from "./use-on-leave";

const ALIGNS = [
  { value: "start", label: "左对齐", icon: TextAlignStart },
  { value: "center", label: "居中", icon: TextAlignCenter },
  { value: "end", label: "右对齐", icon: TextAlignEnd },
] as const;

const MIXED = "多个值";
const PLACES = [
  {
    label: "位置",
    fields: [
      { key: "x", name: "X" },
      { key: "y", name: "Y" },
    ],
  },
  {
    label: "尺寸",
    fields: [
      { key: "width", name: "宽" },
      { key: "height", name: "高" },
    ],
  },
] as const;

type Filled = Exclude<Layer, { kind: "image" }>;
const isFilled = (layer: Layer): layer is Filled => layer.kind !== "image";
const isText = (layer: Layer): layer is TextLayer => layer.kind === "text";

/** 检查器：选中一个写它的，选中几个时写一样的那几项，改了就都改 */
export function CanvasInspector({
  canvas,
  swatches,
}: {
  canvas: Canvas;
  swatches: ColorPanelProps["swatches"];
}) {
  const layers = canvas.chosen.map(({ layer }) => layer);
  return (
    <Inspector className="flex-1">
      {layers.length === 0 ? (
        <InspectorEmpty />
      ) : (
        <Properties
          // 换了选中的对象就是新的一份，写了一半的字不会留给下一个
          key={layers.map(({ id }) => id).join()}
          canvas={canvas}
          layers={layers}
          swatches={swatches}
        />
      )}
    </Inspector>
  );
}

function Properties({
  canvas,
  layers,
  swatches,
}: {
  canvas: Canvas;
  layers: readonly Layer[];
  swatches: ColorPanelProps["swatches"];
}) {
  const { selected, change, settle } = canvas;
  /** tag 一样的连着改几次算一步，写完再算下一步 */
  const patch = (next: Partial<Layer>, tag?: string) =>
    change(selected, (layer) => ({ ...layer, ...next }) as Layer, tag);
  /** 名称删光了就离开：写回它是什么，列表里不能有空的 */
  const fillName = () =>
    change(
      selected,
      (layer) => (layer.name.trim() ? layer : { ...layer, name: KIND_NAMES[layer.kind] }),
      "name",
    );
  useOnLeave(fillName);
  const filled = layers.every(isFilled) ? layers.filter(isFilled) : [];
  const texts = layers.every(isText) ? layers.filter(isText) : [];
  const several = layers.length > 1;
  const name = shared(layers, (layer) => layer.name);
  const opacity = shared(filled, (layer) => layer.opacity);
  return (
    <>
      <InspectorGroup title={several ? `已选 ${layers.length} 个对象` : "位置和大小"}>
        <InspectorRow label="名称">
          <TextField
            label="名称"
            hideLabel
            clearable={false}
            placeholder={name === null ? MIXED : undefined}
            value={name ?? ""}
            onChange={(event) => patch({ name: event.target.value }, "name")}
            onBlur={() => {
              fillName();
              settle();
            }}
          />
        </InspectorRow>
        {PLACES.map(({ label, fields }) => (
          <InspectorRow key={label} label={label}>
            {fields.map(({ key, name: short }) => (
              <NumberField
                key={key}
                compact
                label={short}
                prefix={short}
                min={label === "尺寸" ? 1 : undefined}
                placeholder={MIXED}
                value={shared(layers, (layer) => layer[key])}
                onValueChange={(value) => {
                  if (value !== null)
                    patch(
                      { [key]: value, ...(key === "width" && texts.length && { wrap: true }) },
                      key,
                    );
                }}
                onValueCommitted={settle}
              />
            ))}
          </InspectorRow>
        ))}
      </InspectorGroup>
      <InspectorGroup title="外观">
        {filled.length > 0 && (
          <InspectorRow label="填充">
            <ColorField
              label="填充"
              hideLabel
              swatches={swatches}
              placeholder={MIXED}
              // 不透明度不一样时也算多个值
              value={opacity === null ? null : shared(filled, (layer) => layer.fill)}
              onValueChange={(fill) => patch({ fill }, "fill")}
              onValueCommitted={settle}
              opacity={opacity ?? undefined}
              onOpacityChange={(next) => patch({ opacity: next }, "opacity")}
              onOpacityCommitted={settle}
            />
          </InspectorRow>
        )}
        {texts.length > 0 && (
          <InspectorRow label="对齐">
            <SegmentedControl<Align>
              label="对齐"
              iconOnly
              options={ALIGNS}
              value={shared(texts, (layer) => layer.align)}
              onValueChange={(align) => patch({ align })}
            />
          </InspectorRow>
        )}
        <InspectorRow
          label="显示"
          trailing={
            <Switch
              aria-label="显示"
              checked={shared(layers, (layer) => !layer.hidden)}
              onCheckedChange={(shown) => patch({ hidden: !shown })}
            />
          }
        />
      </InspectorGroup>
    </>
  );
}
