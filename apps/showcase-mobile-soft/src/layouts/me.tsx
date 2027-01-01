import type { ComponentRef, Ref } from "react";
import { type ImageSourcePropType, Pressable, ScrollView, View } from "react-native";
import { Avatar } from "@ui/mobile-soft/avatar";
import { EntryGrid } from "../components/entry-grid";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { ChevronRightIcon, MapPinIcon } from "@ui/mobile-soft/icons";
import { useColor } from "@ui/mobile-soft/lib";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { Page } from "@ui/mobile-soft/page";
import { PressLayer } from "@ui/mobile-soft/press-layer";
import { Stat, StatGroup } from "@ui/mobile-soft/stat";
import { Text } from "@ui/mobile-soft/text";
import { TopBar } from "@ui/mobile-soft/top-bar";
import {
  CalendarCheckIcon,
  CircleQuestionMarkIcon,
  FilePenLineIcon,
  ImagesIcon,
  InfoIcon,
  ScanLineIcon,
  SettingsIcon,
  TicketIcon,
  UsersIcon,
} from "../sample-icons";

const ENTRIES = [
  { label: "我的活动", icon: CalendarCheckIcon },
  { label: "卡券", icon: TicketIcon },
  { label: "相册", icon: ImagesIcon },
  { label: "家人", icon: UsersIcon },
];

/** 列表里能点开的几项 */
export type MeEntry = "drafts" | "places" | "help" | "about";

/** 设计稿“详情_个人中心”：用得最多的四个入口做成图标，其余放进列表。底部标签栏由外面放 */
export function MePage({
  name,
  avatar,
  saved,
  onScan,
  onSettings,
  onProfile,
  onSaved,
  onShortcut,
  onOpen,
  ref,
}: {
  name: string;
  avatar?: ImageSourcePropType;
  /** 收藏了几个 */
  saved: number;
  onScan: () => void;
  onSettings: () => void;
  onProfile: () => void;
  onSaved: () => void;
  /** 点四个常用入口 */
  onShortcut: () => void;
  onOpen: (entry: MeEntry) => void;
  /** 再点一次标签时用它回到顶部 */
  ref?: Ref<ComponentRef<typeof ScrollView>>;
}) {
  return (
    <Page
      ref={ref}
      header={
        <TopBar
          size="lg"
          title="我的"
          trailing={
            <>
              <IconButton icon={ScanLineIcon} label="扫一扫" onPress={onScan} />
              <IconButton icon={SettingsIcon} label="设置" onPress={onSettings} />
            </>
          }
        />
      }
      tabs
      gap={20}
    >
      <Me name={name} avatar={avatar} onPress={onProfile} />
      <StatGroup>
        <Pressable accessibilityRole="button" onPress={onSaved}>
          {({ pressed }) => (
            <>
              <PressLayer pressed={pressed} className="-inset-y-2 rounded-soft-xl" />
              <Stat label="收藏" value={String(saved)} />
            </>
          )}
        </Pressable>
        <Stat label="足迹" value="128" />
      </StatGroup>
      <EntryGrid items={ENTRIES.map((entry) => ({ ...entry, onPress: onShortcut }))} />
      <ListGroup divider={50}>
        <ListItem icon={FilePenLineIcon} title="草稿" value="2" onPress={() => onOpen("drafts")} />
        <ListItem icon={MapPinIcon} title="地址" onPress={() => onOpen("places")} />
        <ListItem icon={CircleQuestionMarkIcon} title="帮助与反馈" onPress={() => onOpen("help")} />
        <ListItem icon={InfoIcon} title="关于" onPress={() => onOpen("about")} />
      </ListGroup>
    </Page>
  );
}

function Me({
  name,
  avatar,
  onPress,
}: {
  name: string;
  avatar?: ImageSourcePropType;
  onPress: () => void;
}) {
  const color = useColor("text-tertiary");
  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      {({ pressed }) => (
        <View className="flex-row items-center gap-4">
          <PressLayer pressed={pressed} className="-inset-x-2 -inset-y-1 rounded-soft-2xl" />
          <Avatar name={name} image={avatar} size="lg" />
          <View className="flex-1">
            <Text numberOfLines={1} className="text-soft-2xl font-bold text-soft-text-primary">
              {name}
            </Text>
            <Text numberOfLines={1} className="text-soft-md text-soft-text-secondary">
              查看个人主页
            </Text>
          </View>
          <ChevronRightIcon size={20} color={color} />
        </View>
      )}
    </Pressable>
  );
}
