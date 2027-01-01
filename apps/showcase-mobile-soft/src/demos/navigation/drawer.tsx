import { useState } from "react";
import { View } from "react-native";
import { Avatar } from "@ui/mobile-soft/avatar";
import { Button } from "@ui/mobile-soft/button";
import { Drawer } from "@ui/mobile-soft/drawer";
import { InboxIcon, TrashIcon } from "@ui/mobile-soft/icons";
import { Text } from "@ui/mobile-soft/text";
import {
  BookmarkIcon,
  CalendarIcon,
  FolderIcon,
  HouseIcon,
  ImagesIcon,
  SettingsIcon,
  StarIcon,
  TicketIcon,
  UsersIcon,
} from "../../sample-icons";
import { DrawerEntry, type DrawerEntryProps } from "../../components/drawer-entry";
import { Section } from "../../section";

type Entry = Pick<DrawerEntryProps, "label" | "icon" | "count">;

const FEW: Entry[] = [
  { label: "首页", icon: HouseIcon },
  { label: "收件箱", icon: InboxIcon, count: 12 },
  { label: "日程", icon: CalendarIcon },
  { label: "文件", icon: FolderIcon },
  { label: "回收站", icon: TrashIcon },
];
const MANY: Entry[] = [
  ...FEW,
  { label: "相册", icon: ImagesIcon },
  { label: "收藏", icon: StarIcon },
  { label: "书签", icon: BookmarkIcon },
  { label: "卡券", icon: TicketIcon },
  { label: "家人", icon: UsersIcon },
  ...["一", "二", "三", "四", "五"].map((name) => ({ label: `文件夹${name}`, icon: FolderIcon })),
];

export function DrawerDemo() {
  const [open, setOpen] = useState<"few" | "many" | null>(null);
  const [page, setPage] = useState("首页");
  const close = () => setOpen(null);
  // 抽屉只管面板，里面的入口是应用用选项行拼的 DrawerEntry；点了由这里收起
  const link = (entry: Entry) => (
    <DrawerEntry
      key={entry.label}
      {...entry}
      selected={entry.label === page}
      onPress={() => {
        setPage(entry.label);
        close();
      }}
    />
  );
  const shared = {
    onClose: close,
    header: (
      <View className="flex-row items-center gap-3">
        <Avatar name="张三" />
        <View className="flex-1">
          <Text
            numberOfLines={1}
            className="text-soft-lg font-soft-semibold text-soft-text-primary"
          >
            张三
          </Text>
          <Text numberOfLines={1} className="text-soft-sm text-soft-text-secondary">
            name@example.com
          </Text>
        </View>
      </View>
    ),
    footer: link({ label: "设置", icon: SettingsIcon }),
  };
  return (
    <>
      <Section title="侧边抽屉">
        <View className="flex-row flex-wrap gap-2">
          <Button variant="elevated" label="打开抽屉" onPress={() => setOpen("few")} />
          <Button variant="elevated" label="入口很多" onPress={() => setOpen("many")} />
        </View>
        <Text className="text-soft-sm text-soft-text-secondary">当前页面：{page}</Text>
      </Section>
      <Drawer visible={open === "few"} {...shared}>
        {FEW.map(link)}
      </Drawer>
      <Drawer visible={open === "many"} {...shared}>
        {MANY.map(link)}
      </Drawer>
    </>
  );
}
