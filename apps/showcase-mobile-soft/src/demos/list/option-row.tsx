import { useState } from "react";
import { View } from "react-native";
import { Badge } from "@ui/mobile-soft/badge";
import { CheckIcon, InboxIcon, TrashIcon } from "@ui/mobile-soft/icons";
import { useColor } from "@ui/mobile-soft/lib";
import { OptionRow } from "@ui/mobile-soft/option-row";
import { Text } from "@ui/mobile-soft/text";
import { FolderIcon, HouseIcon } from "../../sample-icons";
import { Section } from "../../section";

const PLAIN = ["选项一", "选项二", "选项三"];
const ENTRIES = [
  { label: "首页", icon: HouseIcon },
  { label: "收件箱", icon: InboxIcon },
  { label: "文件", icon: FolderIcon },
];

/** 圆角的一行，选中时铺一层品牌浅色。前后放什么由用的地方定：勾、数量、角标、图标 */
export function OptionRowDemo() {
  const [plain, setPlain] = useState("选项一");
  const [entry, setEntry] = useState("首页");
  const check = useColor("brand-text");
  return (
    <Section title="选项行">
      <View className="gap-1 rounded-soft-2xl bg-soft-bg-surface p-2 shadow-soft-sm">
        {PLAIN.map((option) => (
          <OptionRow
            key={option}
            selected={plain === option}
            trailing={plain === option && <CheckIcon size={20} color={check} />}
            onPress={() => setPlain(option)}
          >
            {option}
          </OptionRow>
        ))}
        <OptionRow disabled>不可选</OptionRow>
      </View>
      <Text className="text-soft-xs text-soft-text-secondary">
        带图标；后面放数量或角标；留白用 classNames 改窄
      </Text>
      <View className="gap-1 rounded-soft-2xl bg-soft-bg-surface p-2 shadow-soft-sm">
        {ENTRIES.map(({ label, icon }) => (
          <OptionRow
            key={label}
            icon={icon}
            selected={entry === label}
            classNames={{ box: "px-3" }}
            trailing={
              label === "收件箱" ? (
                <Badge count={12} />
              ) : (
                label === "文件" && (
                  <Text className="text-soft-sm text-soft-text-secondary">36</Text>
                )
              )
            }
            onPress={() => setEntry(label)}
          >
            {label}
          </OptionRow>
        ))}
        <OptionRow icon={TrashIcon} classNames={{ box: "px-3" }} disabled>
          回收站
        </OptionRow>
      </View>
    </Section>
  );
}
