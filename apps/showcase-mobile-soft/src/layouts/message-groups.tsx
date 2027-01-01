import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FlatList, type FlatListSection } from "@ui/mobile-soft/flat-list";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { LargeTitle, TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/base-native/scrolled";
import { MediaItem } from "../components/media-item";
import { SquarePenIcon } from "../sample-icons";
import { Initial } from "./list-leading";
import type { Message } from "./messages";

export type MessageGroupsPageProps = {
  groups: readonly FlatListSection<Message>[];
  onBack?: () => void;
  onWrite: () => void;
  onOpen: (message: Message) => void;
};

/** 设计稿“列表 · 分组”：按时间分组，大标题跟着内容滚走 */
export function MessageGroupsPage({ groups, onBack, onWrite, onOpen }: MessageGroupsPageProps) {
  const insets = useSafeAreaInsets();
  // 滚过 32，大标题就看不见了
  const { scrolled, onScroll } = useScrolled(32);
  return (
    <View className="flex-1 bg-soft-bg-surface">
      <TopBar
        surface="surface"
        title="消息"
        titleOnScroll
        scrolled={scrolled}
        leading={onBack && <TopBarBack onPress={onBack} />}
        trailing={<IconButton icon={SquarePenIcon} label="写消息" onPress={onWrite} />}
      />
      <FlatList
        sections={groups}
        keyExtractor={(message) => message.name}
        divider={68}
        ListHeaderComponent={<LargeTitle>消息</LargeTitle>}
        renderItem={({ item }) => (
          <MediaItem
            leading={<Initial text={item.avatar} />}
            title={item.name}
            description={item.text}
            value={item.time}
            trailing={null}
            onPress={() => onOpen(item)}
          />
        )}
        onScroll={onScroll}
        contentContainerStyle={{ paddingBottom: insets.bottom }}
      />
    </View>
  );
}
