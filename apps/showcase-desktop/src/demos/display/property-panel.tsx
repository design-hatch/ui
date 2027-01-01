import { TextAlignCenter, TextAlignEnd, TextAlignStart } from "lucide-react";
import { useState } from "react";
import { ColorField } from "@ui/desktop/color-field";
import { NumberField } from "@ui/desktop/number-field";
import {
  PropertyGroup,
  PropertyPanel,
  PropertyRow,
  PropertySwitch,
} from "@ui/desktop/property-panel";
import { SegmentedControl } from "@ui/desktop/segmented-control";
import { SelectField } from "@ui/desktop/select-field";
import { TextField } from "@ui/desktop/text-field";
import { PropertyEmpty } from "../../components/property-empty";
import { Row } from "../../row";
import { SWATCHES } from "../../samples/canvas-colors";

const PROPERTY_ALIGNS = [
  { value: "start", label: "左对齐", icon: TextAlignStart },
  { value: "center", label: "居中", icon: TextAlignCenter },
  { value: "end", label: "右对齐", icon: TextAlignEnd },
] as const;
type PropertyAlign = (typeof PROPERTY_ALIGNS)[number]["value"];

const PROPERTY_LAYERS = [
  { value: "top", label: "置于顶层" },
  { value: "bottom", label: "置于底层" },
];

/** 一行两个数值 */
const PropertyPair = ({
  label,
  names,
  values,
}: {
  label: string;
  names: readonly [string, string];
  values?: readonly [number, number];
}) => (
  <PropertyRow label={label}>
    {names.map((name, index) => (
      <NumberField
        key={name}
        plain
        label={name}
        prefix={name}
        placeholder={values ? undefined : "多个值"}
        defaultValue={values?.[index]}
      />
    ))}
  </PropertyRow>
);

function PropertySingle() {
  const [opacity, setOpacity] = useState(100);
  const [shown, setShown] = useState(true);
  return (
    <>
      <PropertyGroup title="位置和大小">
        <PropertyRow label="名称">
          <TextField label="名称" labelHidden clearable={false} defaultValue="图层 1" />
        </PropertyRow>
        <PropertyPair label="位置" names={["X", "Y"]} values={[120, 64]} />
        <PropertyPair label="尺寸" names={["宽", "高"]} values={[320, 180]} />
      </PropertyGroup>
      <PropertyGroup title="外观">
        <PropertyRow label="填充">
          <ColorField
            label="填充"
            labelHidden
            swatches={SWATCHES}
            defaultValue="#257DE0"
            opacity={opacity}
            onOpacityChange={setOpacity}
          />
        </PropertyRow>
        <PropertyRow label="对齐">
          <SegmentedControl label="对齐" iconOnly options={PROPERTY_ALIGNS} />
        </PropertyRow>
        <PropertyRow label="显示" end>
          <PropertySwitch label="显示" checked={shown} onCheckedChange={setShown} />
        </PropertyRow>
      </PropertyGroup>
    </>
  );
}

function PropertyMultiple() {
  const [fill, setFill] = useState<string | null>(null);
  const [align, setAlign] = useState<PropertyAlign | null>(null);
  const [layer, setLayer] = useState<string | null>(null);
  /** 有的显示、有的没显示 */
  const [shown, setShown] = useState<boolean | null>(null);
  return (
    <PropertyGroup title="已选 3 个对象">
      <PropertyRow label="名称">
        <TextField label="名称" labelHidden clearable={false} placeholder="多个值" />
      </PropertyRow>
      <PropertyPair label="位置" names={["X", "Y"]} />
      <PropertyRow label="层级">
        <SelectField
          label="层级"
          labelHidden
          options={PROPERTY_LAYERS}
          placeholder="多个值"
          value={layer}
          onValueChange={setLayer}
        />
      </PropertyRow>
      <PropertyRow label="填充">
        <ColorField
          label="填充"
          labelHidden
          swatches={SWATCHES}
          placeholder="多个值"
          value={fill}
          onValueChange={setFill}
        />
      </PropertyRow>
      <PropertyRow label="对齐">
        <SegmentedControl
          label="对齐"
          iconOnly
          options={PROPERTY_ALIGNS}
          value={align}
          onValueChange={setAlign}
        />
      </PropertyRow>
      <PropertyRow label="显示" end>
        <PropertySwitch label="显示" checked={shown} onCheckedChange={setShown} />
      </PropertyRow>
    </PropertyGroup>
  );
}

export function PropertyPanelDemo() {
  return (
    <>
      <Row label="选中一个">
        <PropertyPanel>
          <PropertySingle />
        </PropertyPanel>
      </Row>
      <Row label="选中几个">
        <PropertyPanel>
          <PropertyMultiple />
        </PropertyPanel>
      </Row>
      <Row label="没有选中">
        <PropertyPanel>
          <PropertyEmpty />
        </PropertyPanel>
      </Row>
      <Row label="最窄，放不下">
        <div className="h-60">
          <PropertyPanel width={240}>
            <PropertySingle />
          </PropertyPanel>
        </div>
      </Row>
    </>
  );
}
