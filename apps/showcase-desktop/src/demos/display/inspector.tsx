import { TextAlignCenter, TextAlignEnd, TextAlignStart } from "lucide-react";
import { useState } from "react";
import { ColorField } from "@ui/desktop/color-field";
import { NumberField } from "@ui/desktop/number-field";
import { InspectorGroup, Inspector, InspectorRow } from "@ui/desktop/inspector";
import { SegmentedControl } from "@ui/desktop/segmented-control";
import { SelectField } from "@ui/desktop/select-field";
import { Switch } from "@ui/desktop/switch";
import { TextField } from "@ui/desktop/text-field";
import { InspectorEmpty } from "../../components/inspector-empty";
import { Row } from "../../row";
import { SWATCHES } from "../../samples/canvas-colors";

const INSPECTOR_ALIGNS = [
  { value: "start", label: "左对齐", icon: TextAlignStart },
  { value: "center", label: "居中", icon: TextAlignCenter },
  { value: "end", label: "右对齐", icon: TextAlignEnd },
] as const;
type InspectorAlign = (typeof INSPECTOR_ALIGNS)[number]["value"];

const INSPECTOR_LAYERS = [
  { value: "top", label: "置于顶层" },
  { value: "bottom", label: "置于底层" },
];

/** 一行两个数值 */
const InspectorPair = ({
  label,
  names,
  values,
}: {
  label: string;
  names: readonly [string, string];
  values?: readonly [number, number];
}) => (
  <InspectorRow label={label}>
    {names.map((name, index) => (
      <NumberField
        key={name}
        compact
        label={name}
        prefix={name}
        placeholder={values ? undefined : "多个值"}
        defaultValue={values?.[index]}
      />
    ))}
  </InspectorRow>
);

function InspectorSingle() {
  const [opacity, setOpacity] = useState(100);
  const [shown, setShown] = useState(true);
  return (
    <>
      <InspectorGroup title="位置和大小">
        <InspectorRow label="名称">
          <TextField label="名称" hideLabel clearable={false} defaultValue="图层 1" />
        </InspectorRow>
        <InspectorPair label="位置" names={["X", "Y"]} values={[120, 64]} />
        <InspectorPair label="尺寸" names={["宽", "高"]} values={[320, 180]} />
      </InspectorGroup>
      <InspectorGroup title="外观">
        <InspectorRow label="填充">
          <ColorField
            label="填充"
            hideLabel
            swatches={SWATCHES}
            defaultValue="#257DE0"
            opacity={opacity}
            onOpacityChange={setOpacity}
          />
        </InspectorRow>
        <InspectorRow label="对齐">
          <SegmentedControl label="对齐" iconOnly options={INSPECTOR_ALIGNS} />
        </InspectorRow>
        <InspectorRow
          label="显示"
          trailing={<Switch aria-label="显示" checked={shown} onCheckedChange={setShown} />}
        />
      </InspectorGroup>
    </>
  );
}

function InspectorMultiple() {
  const [fill, setFill] = useState<string | null>(null);
  const [align, setAlign] = useState<InspectorAlign | null>(null);
  const [layer, setLayer] = useState<string | null>(null);
  /** 有的显示、有的没显示 */
  const [shown, setShown] = useState<boolean | null>(null);
  return (
    <InspectorGroup title="已选 3 个对象">
      <InspectorRow label="名称">
        <TextField label="名称" hideLabel clearable={false} placeholder="多个值" />
      </InspectorRow>
      <InspectorPair label="位置" names={["X", "Y"]} />
      <InspectorRow label="层级">
        <SelectField
          label="层级"
          hideLabel
          options={INSPECTOR_LAYERS}
          placeholder="多个值"
          value={layer}
          onValueChange={setLayer}
        />
      </InspectorRow>
      <InspectorRow label="填充">
        <ColorField
          label="填充"
          hideLabel
          swatches={SWATCHES}
          placeholder="多个值"
          value={fill}
          onValueChange={setFill}
        />
      </InspectorRow>
      <InspectorRow label="对齐">
        <SegmentedControl
          label="对齐"
          iconOnly
          options={INSPECTOR_ALIGNS}
          value={align}
          onValueChange={setAlign}
        />
      </InspectorRow>
      <InspectorRow
        label="显示"
        trailing={<Switch aria-label="显示" checked={shown} onCheckedChange={setShown} />}
      />
    </InspectorGroup>
  );
}

export function InspectorDemo() {
  return (
    <>
      <Row label="选中一个">
        <Inspector>
          <InspectorSingle />
        </Inspector>
      </Row>
      <Row label="选中几个">
        <Inspector>
          <InspectorMultiple />
        </Inspector>
      </Row>
      <Row label="没有选中">
        <Inspector>
          <InspectorEmpty />
        </Inspector>
      </Row>
      <Row label="最窄，放不下">
        <div className="h-60">
          <Inspector width={240}>
            <InspectorSingle />
          </Inspector>
        </div>
      </Row>
    </>
  );
}
