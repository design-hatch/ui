import { useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar } from "@ui/mobile-soft/avatar";
import { Drawer } from "@ui/mobile-soft/drawer";
import { FlatList } from "@ui/mobile-soft/flat-list";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { InboxIcon, SearchIcon, TrashIcon } from "@ui/mobile-soft/icons";
import { Text } from "@ui/mobile-soft/text";
import { TopBar } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/base-native/scrolled";
import { DrawerEntry } from "../components/drawer-entry";
import { MediaItem } from "../components/media-item";
import { CalendarIcon, FolderIcon, HouseIcon, MenuIcon, SettingsIcon } from "../sample-icons";
import { Initial, Thumbnail } from "./list-leading";

type Update = {
  /** 没有头像的是文件夹，前面放小图 */
  avatar?: string;
  title: string;
  description: string;
  time: string;
};

const SECTIONS: readonly { title: string; data: readonly Update[] }[] = [
  {
    title: "今天",
    data: [
      { avatar: "李", title: "李四", description: "已更新会议记录", time: "10:24" },
      { title: "设计素材", description: "新增 3 张图片", time: "09:12" },
    ],
  },
  {
    title: "昨天",
    data: [
      { avatar: "王", title: "王五", description: "周末一起去看展吗", time: "18:40" },
      { title: "读书清单", description: "新增 2 本书", time: "12:05" },
    ],
  },
];

const ENTRIES = [
  { label: "首页", icon: HouseIcon },
  { label: "收件箱", icon: InboxIcon, count: 12 },
  { label: "日程", icon: CalendarIcon },
  { label: "文件", icon: FolderIcon },
  { label: "回收站", icon: TrashIcon },
];

/** 设计稿“框架_侧边抽屉”：一级入口超过 5 个时，用抽屉代替底部标签栏 */
export function DrawerHomePage({
  startOpen = false,
  onSearch,
  onOpen,
  onNavigate,
}: {
  /** 打开页面时抽屉就开着，对照画板用 */
  startOpen?: boolean;
  onSearch: () => void;
  onOpen: () => void;
  /** 在抽屉里选了别的一级页面 */
  onNavigate: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(startOpen);
  const { scrolled, onScroll } = useScrolled();
  // 选了别的页面：先收起抽屉再走
  const leave = () => {
    setOpen(false);
    onNavigate();
  };
  return (
    <View className="flex-1 bg-soft-bg-surface">
      <TopBar
        surface="surface"
        title="首页"
        scrolled={scrolled}
        leading={<IconButton icon={MenuIcon} onPress={() => setOpen(true)} />}
        trailing={<IconButton icon={SearchIcon} onPress={onSearch} />}
      />
      <FlatList
        sections={SECTIONS}
        divider={68}
        keyExtractor={({ title }) => title}
        onScroll={onScroll}
        contentContainerStyle={{ paddingBottom: insets.bottom }}
        renderItem={({ item: { avatar, time, ...item } }) => (
          <MediaItem
            leading={avatar === undefined ? <Thumbnail /> : <Initial text={avatar} />}
            {...item}
            value={time}
            trailing={null}
            onPress={onOpen}
          />
        )}
      />
      <Drawer
        visible={open}
        onClose={() => setOpen(false)}
        header={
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
        }
        footer={<DrawerEntry label="设置" icon={SettingsIcon} onPress={leave} />}
      >
        {ENTRIES.map((entry, index) => (
          <DrawerEntry
            key={entry.label}
            {...entry}
            selected={index === 0}
            onPress={index === 0 ? () => setOpen(false) : leave}
          />
        ))}
      </Drawer>
    </View>
  );
}
