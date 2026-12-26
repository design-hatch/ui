import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FlatList, type FlatListSection } from "@/components/ui/flat-list";
import { ListItem } from "@/components/ui/list";
import { LargeTitle, TopBar } from "@/components/ui/top-bar";
import { useScrolled } from "@/components/ui/use-scrolled";
import { SquarePenIcon } from "../sample-icons";
import type { Message } from "./messages";

export const MESSAGE_GROUPS: readonly FlatListSection<Message>[] = [
  {
    title: "今天",
    data: [
      { avatar: "李", name: "李四", text: "照片我发到共享相册了", time: "10:24" },
      { avatar: "王", name: "王五", text: "好的，周六见", time: "09:12" },
    ],
  },
  {
    title: "昨天",
    data: [
      { avatar: "妈", name: "妈妈", text: "降温了，多穿点", time: "20:15" },
      { avatar: "读", name: "读书小组", text: "下周一起聊第三章", time: "18:40" },
      { avatar: "林", name: "小林", text: "谢谢你的推荐", time: "12:05" },
    ],
  },
  {
    title: "更早",
    data: [{ avatar: "赵", name: "赵六", text: "资料已经收到", time: "12月20日" }],
  },
];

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
    <View className="flex-1 bg-ui-bg-surface">
      <TopBar
        surface
        variant="large"
        title="消息"
        scrolled={scrolled}
        onBack={onBack}
        actions={[{ icon: SquarePenIcon, label: "写消息", onPress: onWrite }]}
      />
      <FlatList
        sections={groups}
        keyExtractor={(message) => message.name}
        divider="inset-avatar"
        ListHeaderComponent={<LargeTitle>消息</LargeTitle>}
        renderItem={({ item }) => (
          <ListItem
            avatar={item.avatar}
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
