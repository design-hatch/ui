import type { ComponentRef, Ref } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Avatar } from "@ui/mobile-soft/avatar";
import { EntryGrid } from "../components/entry-grid";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { ChevronRightIcon, MapPinIcon } from "@ui/mobile-soft/icons";
import { useColor } from "@ui/mobile-soft/lib";
import { ListGroup, ListItem } from "@ui/mobile-soft/list";
import { Page } from "@ui/mobile-soft/page";
import { PressLayer } from "@ui/mobile-soft/press-layer";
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

/** 设计稿“账号_未登录”：没登录时的“我的”，入口照样在，没有数字。底部标签栏由外面放 */
export function SignedOutPage({
  onScan,
  onSettings,
  onLogin,
  onOpen,
  ref,
}: {
  onScan: () => void;
  onSettings: () => void;
  /** 点最上面一行，或者点要登录才能看的入口 */
  onLogin: () => void;
  /** 点不用登录也能看的，例如“关于” */
  onOpen: (entry: "help" | "about") => void;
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
      <SignIn onPress={onLogin} />
      <EntryGrid items={ENTRIES.map((entry) => ({ ...entry, onPress: onLogin }))} />
      <ListGroup divider={50}>
        <ListItem icon={FilePenLineIcon} title="草稿" onPress={onLogin} />
        <ListItem icon={MapPinIcon} title="地址" onPress={onLogin} />
        <ListItem icon={CircleQuestionMarkIcon} title="帮助与反馈" onPress={() => onOpen("help")} />
        <ListItem icon={InfoIcon} title="关于" onPress={() => onOpen("about")} />
      </ListGroup>
    </Page>
  );
}

function SignIn({ onPress }: { onPress: () => void }) {
  const color = useColor("text-tertiary");
  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      {({ pressed }) => (
        <View className="flex-row items-center gap-4">
          <PressLayer pressed={pressed} className="-inset-x-2 -inset-y-1 rounded-soft-2xl" />
          <Avatar size="lg" />
          <View className="flex-1">
            <Text numberOfLines={1} className="text-soft-2xl font-bold text-soft-text-primary">
              登录 / 注册
            </Text>
            <Text numberOfLines={1} className="text-soft-md text-soft-text-secondary">
              登录后能看到报名和收藏
            </Text>
          </View>
          <ChevronRightIcon size={20} color={color} />
        </View>
      )}
    </Pressable>
  );
}
