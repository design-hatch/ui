import { useState } from "react";
import { MapPinIcon } from "@/components/ui/icons";
import { SelectField } from "@/components/ui/select-field";
import { CalendarIcon } from "../sample-icons";
import { Section } from "../section";

export function SelectFieldDemo() {
  // 选择器还没做，点一下打开，再点一下当作选好了
  const [open, setOpen] = useState(false);
  const [city, setCity] = useState("");
  return (
    <Section title="选择框">
      <SelectField
        label="城市"
        value={city}
        open={open}
        onPress={() => {
          if (open) setCity(city ? "" : "上海");
          setOpen(!open);
        }}
        helper="用于推荐附近的内容"
        requirement="必填"
        testID="select"
      />
      <SelectField label="城市" value="" open onPress={() => {}} />
      <SelectField label="城市" value="上海" onPress={() => {}} />
      <SelectField label="城市" value="" error="请选择城市" onPress={() => {}} />
      <SelectField label="城市" value="上海" helper="用于推荐附近的内容" disabled />
      <SelectField
        label="时间"
        value="12月26日 周六 08:30"
        icon={CalendarIcon}
        onPress={() => {}}
      />
      <SelectField
        label="集合地点"
        value=""
        requirement="必填"
        icon={MapPinIcon}
        onPress={() => {}}
      />
    </Section>
  );
}
