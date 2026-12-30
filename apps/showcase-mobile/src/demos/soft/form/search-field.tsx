import { useState } from "react";
import { View } from "react-native";
import { SearchField } from "@ui/mobile-soft/search-field";
import { Section } from "../../../section";

export function SearchFieldDemo() {
  const [empty, setEmpty] = useState("");
  const [filled, setFilled] = useState("关键词");
  const [plain, setPlain] = useState("");
  const [sunken, setSunken] = useState("");
  return (
    <Section title="搜索框">
      <SearchField value={empty} onChangeText={setEmpty} testID="search" />
      <SearchField value={filled} onChangeText={setFilled} />
      <SearchField
        value={plain}
        onChangeText={setPlain}
        placeholder="没有取消"
        cancelable={false}
      />
      <SearchField value="" disabled />
      {/* 白色页面上用凹陷底色 */}
      <View className="rounded-soft-2xl bg-soft-bg-surface p-4">
        <SearchField value={sunken} onChangeText={setSunken} placeholder="搜索城市或拼音" sunken />
      </View>
    </Section>
  );
}
