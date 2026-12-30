import { useState } from "react";
import { View } from "react-native";
import { Button } from "@ui/mobile-soft/button";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { Tooltip, type TooltipPlacement } from "@ui/mobile-soft/tooltip";
import { BookmarkIcon, SettingsIcon } from "../../../sample-icons";
import { Section } from "../../../section";

// 往右的放最左边，往左的放最右边，不然放不下会自动换到对面
const PLACEMENTS: [TooltipPlacement, string][] = [
  ["right", "右"],
  ["top", "上"],
  ["bottom", "下"],
  ["left", "左"],
];

export function TooltipDemo() {
  const [open, setOpen] = useState<TooltipPlacement | "edge" | "long" | null>(null);
  const close = () => setOpen(null);
  return (
    <Section title="气泡提示">
      <View className="flex-row justify-between">
        {PLACEMENTS.map(([placement, label]) => (
          <Tooltip
            key={placement}
            text="长按可以多选"
            placement={placement}
            visible={open === placement}
            onClose={close}
          >
            <Button variant="elevated" label={label} onPress={() => setOpen(placement)} />
          </Tooltip>
        ))}
      </View>
      {/* 目标靠边时，气泡往里让，箭头仍然指着目标 */}
      <View className="flex-row justify-between">
        <Tooltip
          text="长按可以多选，选好以后再一起移动、分享或删除，不用一个一个来"
          placement="bottom"
          visible={open === "long"}
          onClose={close}
        >
          <IconButton
            icon={SettingsIcon}
            variant="subtle"
            label="设置"
            onPress={() => setOpen("long")}
          />
        </Tooltip>
        <Tooltip text="收藏后在这里找" visible={open === "edge"} onClose={close}>
          <IconButton
            icon={BookmarkIcon}
            variant="subtle"
            label="收藏"
            onPress={() => setOpen("edge")}
          />
        </Tooltip>
      </View>
    </Section>
  );
}
