import { useState } from "react";
import { View } from "react-native";
import { ActionSheet } from "@/components/ui/action-sheet";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { TrashIcon } from "@/components/ui/icons";
import { Text } from "@/components/ui/text";
import { FolderInputIcon, PencilIcon, ShareIcon } from "../../sample-icons";
import { Section } from "../../section";

type OpenSheet = "plain" | "titled" | "long" | null;

export function ActionSheetDemo() {
  const [open, setOpen] = useState<OpenSheet>(null);
  const [chosen, setChosen] = useState("还没有选");
  const [confirming, setConfirming] = useState(false);
  const close = () => setOpen(null);
  const items = [
    { icon: ShareIcon, label: "分享", onPress: () => setChosen("分享") },
    { icon: PencilIcon, label: "重命名", onPress: () => setChosen("重命名") },
    { icon: FolderInputIcon, label: "移动到…", onPress: () => setChosen("移动到…") },
    { icon: TrashIcon, label: "删除", danger: true, onPress: () => setConfirming(true) },
  ];
  return (
    <>
      <Section title="操作菜单">
        <View className="flex-row flex-wrap gap-2">
          <Button variant="elevated" label="无标题" onPress={() => setOpen("plain")} />
          <Button variant="elevated" label="带标题" onPress={() => setOpen("titled")} />
          <Button variant="elevated" label="选项很多" onPress={() => setOpen("long")} />
        </View>
        <Text className="text-ui-sm text-ui-text-secondary">上次选的：{chosen}</Text>
      </Section>

      <ActionSheet visible={open === "plain"} onClose={close} items={items} />
      <ActionSheet
        visible={open === "titled"}
        onClose={close}
        title="会议记录"
        message="昨天 18:20 更新"
        items={items.map((item) => (item.label === "移动到…" ? { ...item, disabled: true } : item))}
      />
      <ActionSheet
        visible={open === "long"}
        onClose={close}
        title="选项很多"
        message="超出的部分在里面滚动"
        items={Array.from({ length: 18 }, (_, index) => ({
          label: `第 ${index + 1} 项`,
          onPress: () => setChosen(`第 ${index + 1} 项`),
        }))}
      />
      <Dialog
        visible={confirming}
        danger
        title="删除“会议记录”？"
        message="删除后不能恢复。"
        primary={{
          label: "删除",
          onPress: () => {
            setConfirming(false);
            setChosen("删除");
          },
        }}
        secondary={{ label: "取消", onPress: () => setConfirming(false) }}
      />
    </>
  );
}
