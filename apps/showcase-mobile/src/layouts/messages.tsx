import { type Ref, useEffect, useImperativeHandle, useRef, useState } from "react";
import { type SectionList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ContextMenu } from "@/components/ui/context-menu";
import { Dialog } from "@/components/ui/dialog";
import { FlatList, type FlatListSection } from "@/components/ui/flat-list";
import { SearchIcon, TrashIcon } from "@/components/ui/icons";
import { ListItem } from "@/components/ui/list";
import type { LoadMoreStatus } from "@/components/ui/load-more";
import { PageState } from "@/components/ui/page-state";
import { SwipeAction, type SwipeActionProps } from "@/components/ui/swipe-action";
import { Text } from "@/components/ui/text";
import { TopBar } from "@/components/ui/top-bar";
import { useScrolled } from "@/components/ui/use-scrolled";
import { BellIcon, MailOpenIcon, MessageIcon } from "../sample-icons";

export type Message = {
  /** 头像里的一个字 */
  avatar: string;
  name: string;
  text: string;
  time: string;
};

export const MESSAGES: readonly Message[] = [
  { avatar: "张", name: "张三", text: "周末的安排我发在群里了", time: "10:24" },
  { avatar: "李", name: "李四", text: "文件已经收到，谢谢", time: "09:51" },
  { avatar: "王", name: "王五", text: "下周一上午可以吗？", time: "昨天" },
  { avatar: "赵", name: "赵六", text: "照片我晚点整理好给你", time: "昨天" },
  { avatar: "陈", name: "陈七", text: "好的，到时候见", time: "12月21日" },
  { avatar: "周", name: "周八", text: "新地址是南门旁边那栋", time: "12月20日" },
];

export type MessagesPageProps = {
  messages: readonly Message[];
  onRefresh: () => Promise<unknown>;
  /** 打开时就在刷新 */
  startRefreshing?: boolean;
  /** 打开时已经左滑展开的那一行 */
  startOpen?: { name: string; stage: NonNullable<SwipeActionProps["defaultStage"]> };
  loadMore?: LoadMoreStatus;
  onSearch: () => void;
  onNotifications: () => void;
  onOpen: (message: Message) => void;
  onRead: (message: Message) => void;
  /** 已经确认过了才调用 */
  onDelete: (message: Message) => void;
  /** 再点一次标签时用它回到顶部 */
  ref?: Ref<{ scrollToTop: () => void }>;
};

/** 设计稿“列表”：下拉刷新、左滑操作、左滑确认删除、已删除。底部标签栏由外面放 */
export function MessagesPage({
  messages,
  onRefresh,
  startRefreshing = false,
  startOpen,
  loadMore,
  onSearch,
  onNotifications,
  onOpen,
  onRead,
  onDelete,
  ref,
}: MessagesPageProps) {
  const insets = useSafeAreaInsets();
  const { scrolled, onScroll } = useScrolled();
  const list = useRef<SectionList<Message, FlatListSection<Message>>>(null);
  useImperativeHandle(
    ref,
    () => ({ scrollToTop: () => list.current?.getScrollResponder()?.scrollTo({ y: 0 }) }),
    [],
  );
  // 只在第一次显示时展开。之后长按这一行，亮起的那份会重新画一遍，不能又是展开的
  const [open, setOpen] = useState(startOpen);
  useEffect(() => setOpen(undefined), []);
  // 从长按菜单里删除时，再问一次。对话框淡出时还要写着名字，所以和开关分开记
  const [target, setTarget] = useState<Message>();
  const [asking, setAsking] = useState(false);
  const ask = (message: Message) => {
    setTarget(message);
    setAsking(true);
  };
  return (
    <View className="flex-1 bg-ui-bg-surface">
      <TopBar
        surface
        variant="root"
        title="消息"
        scrolled={scrolled}
        actions={[
          { icon: SearchIcon, label: "搜索", onPress: onSearch },
          { icon: BellIcon, label: "通知", onPress: onNotifications },
        ]}
      />
      <FlatList
        ref={list}
        data={messages}
        keyExtractor={(message) => message.name}
        divider="inset-avatar"
        onRefresh={onRefresh}
        defaultRefreshing={startRefreshing}
        loadMore={messages.length > 0 ? loadMore : undefined}
        ListEmptyComponent={
          <PageState
            type="empty"
            icon={MessageIcon}
            title="还没有消息"
            message="有人给你发消息时，会显示在这里。"
            className="pt-24"
          />
        }
        onScroll={onScroll}
        // 标签栏高 72，最后一条停在它上方 16
        contentContainerStyle={{ paddingBottom: insets.bottom + 88 }}
        renderItem={({ item }) => (
          // 左滑里的操作，长按菜单里也有
          <ContextMenu
            groups={[
              [{ label: "已读", icon: MailOpenIcon, onPress: () => onRead(item) }],
              [{ label: "删除", icon: TrashIcon, danger: true, onPress: () => ask(item) }],
            ]}
          >
            <SwipeAction
              actions={[{ label: "已读", icon: MailOpenIcon, onPress: () => onRead(item) }]}
              onDelete={() => onDelete(item)}
              defaultStage={open?.name === item.name ? open.stage : undefined}
            >
              <ListItem
                avatar={item.avatar}
                title={item.name}
                description={item.text}
                trailing={<Text className="text-ui-xs text-ui-text-secondary">{item.time}</Text>}
                onPress={() => onOpen(item)}
              />
            </SwipeAction>
          </ContextMenu>
        )}
      />
      <Dialog
        danger
        visible={asking}
        title={`删除和${target?.name}的对话？`}
        message="删除后不能恢复。"
        primary={{
          label: "删除",
          onPress: () => {
            setAsking(false);
            if (target) onDelete(target);
          },
        }}
        secondary={{ label: "取消", onPress: () => setAsking(false) }}
      />
    </View>
  );
}
