import { useState } from "react";
import { MapPinIcon } from "@ui/mobile-soft/icons";
import { Picker } from "@ui/mobile-soft/picker";
import { SelectField } from "@ui/mobile-soft/select-field";
import { CalendarIcon } from "../../../sample-icons";
import { Section } from "../../../section";

const CITIES = ["上海", "杭州", "南京", "苏州"].map((name) => ({ value: name, label: name }));

export function SelectFieldDemo() {
  const [open, setOpen] = useState(false);
  const [city, setCity] = useState("");
  return (
    <Section title="选择框">
      <SelectField
        label="城市"
        value={city}
        open={open}
        onPress={() => setOpen(true)}
        helper="用于推荐附近的内容"
        requirement="必填"
        testID="select"
      />
      <Picker
        type="list"
        title="选择城市"
        visible={open}
        onClose={() => setOpen(false)}
        options={CITIES}
        value={city}
        onConfirm={setCity}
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
