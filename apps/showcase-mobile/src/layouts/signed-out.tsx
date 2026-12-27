import type { ComponentRef, Ref } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar } from "@/components/ui/avatar";
import { EntryGrid } from "@/components/ui/entry-grid";
import { ChevronRightIcon, MapPinIcon } from "@/components/ui/icons";
import { useColor } from "@/components/ui/lib";
import { ListGroup, ListItem } from "@/components/ui/list";
import { PressLayer } from "@/components/ui/press-layer";
import { Text } from "@/components/ui/text";
import { TopBar } from "@/components/ui/top-bar";
import { useScrolled } from "@/components/ui/use-scrolled";
import { useSides } from "@/components/ui/use-sides";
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
  const insets = useSafeAreaInsets();
  const sides = useSides(16);
  const { scrolled, onScroll } = useScrolled();
  return (
    <View className="flex-1 bg-ui-bg-page">
      <TopBar
        variant="root"
        title="我的"
        scrolled={scrolled}
        actions={[
          { icon: ScanLineIcon, label: "扫一扫", onPress: onScan },
          { icon: SettingsIcon, label: "设置", onPress: onSettings },
        ]}
      />
      <ScrollView
        ref={ref}
        onScroll={onScroll}
        contentContainerStyle={{
          gap: 20,
          ...sides,
          paddingTop: 12,
          // 标签栏高 72，最后一条停在它上方 16
          paddingBottom: insets.bottom + 88,
        }}
      >
        <SignIn onPress={onLogin} />
        <EntryGrid items={ENTRIES.map((entry) => ({ ...entry, onPress: onLogin }))} />
        <ListGroup divider="inset-icon">
          <ListItem icon={FilePenLineIcon} title="草稿" onPress={onLogin} />
          <ListItem icon={MapPinIcon} title="地址" onPress={onLogin} />
          <ListItem
            icon={CircleQuestionMarkIcon}
            title="帮助与反馈"
            onPress={() => onOpen("help")}
          />
          <ListItem icon={InfoIcon} title="关于" onPress={() => onOpen("about")} />
        </ListGroup>
      </ScrollView>
    </View>
  );
}

function SignIn({ onPress }: { onPress: () => void }) {
  const color = useColor("text-tertiary");
  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      {({ pressed }) => (
        <View className="flex-row items-center gap-4">
          <PressLayer pressed={pressed} className="-inset-x-2 -inset-y-1 rounded-ui-2xl" />
          <Avatar size="lg" />
          <View className="flex-1">
            <Text numberOfLines={1} className="text-ui-2xl font-bold text-ui-text-primary">
              登录 / 注册
            </Text>
            <Text numberOfLines={1} className="text-ui-md text-ui-text-secondary">
              登录后能看到报名和收藏
            </Text>
          </View>
          <ChevronRightIcon size={20} color={color} />
        </View>
      )}
    </Pressable>
  );
}
