import { type Ref, useEffect, useImperativeHandle, useRef, useState } from "react";
import { type SectionList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@ui/mobile-soft/button";
import { ContextMenu } from "@ui/mobile-soft/context-menu";
import { Dialog } from "@ui/mobile-soft/dialog";
import { FlatList, type FlatListSection } from "@ui/mobile-soft/flat-list";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { SearchIcon, TrashIcon } from "@ui/mobile-soft/icons";
import type { LoadMoreStatus } from "@ui/mobile-soft/load-more";
import { PageState } from "@ui/mobile-soft/page-state";
import { SwipeAction, type SwipeActionProps } from "@ui/mobile-soft/swipe-action";
import { Text } from "@ui/mobile-soft/text";
import { TopBar } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/base-native/scrolled";
import { TAB_BAR_SPACE } from "@ui/mobile-soft/use-sides";
import { MediaItem } from "../components/media-item";
import { BellIcon, MailOpenIcon, MessageIcon } from "../sample-icons";
import { Initial } from "./list-leading";

export type Message = {
  /** 头像里的一个字 */
  avatar: string;
  name: string;
  text: string;
  time: string;
};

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
    <View className="flex-1 bg-soft-bg-surface">
      <TopBar
        surface="surface"
        size="lg"
        title="消息"
        scrolled={scrolled}
        trailing={
          <>
            <IconButton icon={SearchIcon} label="搜索" onPress={onSearch} />
            <IconButton icon={BellIcon} label="通知" onPress={onNotifications} />
          </>
        }
      />
      <FlatList
        ref={list}
        data={messages}
        keyExtractor={(message) => message.name}
        divider={68}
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
        contentContainerStyle={{ paddingBottom: insets.bottom + TAB_BAR_SPACE }}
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
              <MediaItem
                leading={<Initial text={item.avatar} />}
                title={item.name}
                description={item.text}
                trailing={
                  <Text className="text-soft-xs text-soft-text-secondary">{item.time}</Text>
                }
                onPress={() => onOpen(item)}
              />
            </SwipeAction>
          </ContextMenu>
        )}
      />
      <Dialog
        visible={asking}
        title={`删除和${target?.name}的对话？`}
        message="删除后不能恢复。"
        onRequestClose={() => setAsking(false)}
        actions={
          <>
            <Button variant="secondary" label="取消" onPress={() => setAsking(false)} />
            <Button
              variant="danger-solid"
              label="删除"
              onPress={() => {
                setAsking(false);
                if (target) onDelete(target);
              }}
            />
          </>
        }
      />
    </View>
  );
}
