import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import { FlatList, type ImageSourcePropType, Keyboard, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { ActionSheet, ActionSheetItem } from "@ui/mobile-soft/action-sheet";
import { Avatar } from "@ui/mobile-soft/avatar";
import { ChatNotice } from "../components/chat-notice";
import { Chip } from "@ui/mobile-soft/chip";
import { dayNumber } from "@ui/base-native/date";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { EllipsisIcon, FileTextIcon, ImageIcon } from "@ui/mobile-soft/icons";
import { MessageBubble, type MessageFile } from "../components/message-bubble";
import { MessageInput } from "../components/message-input";
import { usePresence } from "@ui/mobile-soft/motion";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useSides } from "@ui/mobile-soft/use-sides";
import { Button } from "@ui/mobile-soft/button";
import { BarHeading } from "../components/bar-heading";
import { formatClock } from "./format-clock";

export type ChatPerson = {
  name: string;
  avatar?: ImageSourcePropType;
  /** 没有头像图片时显示的一个字。不是人名时才传，例如“智能助手”传“助” */
  initial?: string;
};

export type ChatContent =
  | { type?: "text"; text: string }
  /** image 传 null 是还没拿到地址 */
  | { type: "image"; image: ImageSourcePropType | null }
  | { type: "file"; file: MessageFile };

export type ChatMessage = {
  id: string;
  /** 什么时候发的，页面按它插入时间 */
  at: Date;
} & (
  | ({
      from: "self";
      state?: "sending" | "sent" | "failed";
      /** 正在发的文件传了百分之几，0 到 100 */
      progress?: number;
    } & ChatContent)
  | ({
      from: ChatPerson;
      /** 气泡下面的常见问题，点一下就当作自己发的 */
      questions?: readonly string[];
    } & ChatContent)
  /** 系统提示，自己写明时间，例如“今天 14:34，小林已接入” */
  | { from: "system"; text: string }
);

export type ChatPageProps = {
  /** 正在和谁说话，显示在顶部栏。status 例如“人工客服，在线” */
  agent: ChatPerson & { status: string };
  /** 从旧到新 */
  messages: readonly ChatMessage[];
  /** 对方正在输入 */
  typing?: boolean;
  /** 最新一条下面的提示，例如排队、评价服务。要用户处理的才传 action */
  notice?: { text: string; action?: { label: string; onPress: () => void } };
  /** 会话已结束，不能再发 */
  ended?: boolean;
  /** 用来写“今天”“昨天” */
  today: Date;
  /** 打开时输入栏里已经写了什么 */
  initialDraft?: string;
  /** 正在写的字。要在页面关掉以后留着时用 */
  onDraftChange?: (draft: string) => void;
  /** 从最新一条往上翻了多远，记在外面。页面换了地方重新打开时从这里接着看，例如手机展开、合上 */
  position?: RefObject<number>;
  /** 打开时就在写，键盘是弹出来的 */
  startWriting?: boolean;
  /** 和列表并排时不传，没有返回 */
  onBack?: () => void;
  onMore: () => void;
  /**
   * 发文字，点常见问题也是它。发出去、没发出去都改 messages：先加一条 state 是 sending 的，
   * 再改成 sent 或 failed。没发出去的留在原处
   */
  onSend: (text: string) => void;
  onAddImage: () => void;
  onAddFile: () => void;
  /** 重发没发出去的 */
  onResend: (id: string) => void;
  /** 取消正在发的文件 */
  onCancel: (id: string) => void;
  /** 点开图片或文件 */
  onOpen: (id: string) => void;
};

/** 两条消息隔了这么久，中间写上时间 */
const PAUSE = 5 * 60_000;
/** 往上翻了这么远，才算在看旧消息 */
const AWAY = 48;

/** 今天 14:32、昨天 18:20、12月20日 09:00 */
function formatMoment(time: Date, today: Date) {
  const days = dayNumber(today) - dayNumber(time);
  const day =
    days === 0 ? "今天" : days === 1 ? "昨天" : `${time.getMonth() + 1}月${time.getDate()}日`;
  return `${day} ${formatClock(time)}`;
}

type Row = {
  id: string;
  /** 和上一行隔开多少 */
  gap: number;
} & ({ time: string } | { time?: undefined; message: ChatMessage; grouped: boolean });

/** 插入时间，算好哪几条是同一个人接着发的。列表是倒着排的，所以最新的在最前面 */
function toRows(messages: readonly ChatMessage[], today: Date): Row[] {
  const rows: Row[] = [];
  let last: ChatMessage | undefined;
  for (const message of messages) {
    const paused = !last || message.at.getTime() - last.at.getTime() > PAUSE;
    // 系统提示自己写明了时间
    const timed = paused && message.from !== "system";
    if (timed)
      rows.push({ id: `${message.id}-time`, gap: 16, time: formatMoment(message.at, today) });
    const grouped = !timed && isSamePerson(last, message);
    rows.push({ id: message.id, gap: grouped ? 8 : 16, message, grouped });
    last = message;
  }
  return rows.reverse();
}

function isSamePerson(last: ChatMessage | undefined, { from }: ChatMessage) {
  if (!last || from === "system" || last.from === "system") return false;
  if (from === "self" || last.from === "self") return from === last.from;
  return from.name === last.from.name && !last.questions;
}

/**
 * 设计稿“客服”：接待前、对话中、键盘弹起、结束后评价。
 * 最新一条贴着输入栏；往上翻看旧消息时不往下跳，只提示有新消息
 */
export function ChatPage({
  agent,
  messages,
  typing = false,
  notice,
  ended = false,
  today,
  initialDraft,
  onDraftChange,
  position,
  startWriting,
  onBack,
  onMore,
  onSend,
  onAddImage,
  onAddFile,
  onResend,
  onCancel,
  onOpen,
}: ChatPageProps) {
  const rows = useMemo(() => toRows(messages, today), [messages, today]);
  const sides = useSides(16);
  const list = useRef<FlatList<Row>>(null);
  const [adding, setAdding] = useState(false);
  // 只在打开时用一次
  const start = useRef(position?.current ?? 0);

  // 列表倒着排：offset 是 0 时停在最新一条，越大翻得越往上
  const size = useRef({ offset: 0, viewport: 0, content: 0 });
  const [above, setAbove] = useState(false);
  const [below, setBelow] = useState(false);
  const [away, setAway] = useState(false);
  const measure = (next: Partial<typeof size.current>) => {
    Object.assign(size.current, next);
    const { offset, viewport, content } = size.current;
    setAbove(content - offset > viewport + 1);
    setBelow(offset > 1);
    setAway(offset > AWAY);
  };
  const toLatest = () => list.current?.scrollToOffset({ offset: 0, animated: true });

  // 自己刚发的，不管翻到哪里都回到最新一条
  const latest = messages.at(-1);
  const mine = latest?.from === "self" ? latest.id : undefined;
  useEffect(() => {
    if (mine !== undefined && size.current.offset > 0) toLatest();
  }, [mine]);

  // 看旧消息时来了几条
  const [seen, setSeen] = useState(messages.length);
  if (!away && seen !== messages.length) setSeen(messages.length);
  const unread = messages.slice(seen).filter(({ from }) => from !== "self").length;

  return (
    <View className="flex-1 bg-soft-bg-page">
      <TopBar
        title={
          <BarHeading
            leading={<Avatar name={agent.initial ?? agent.name} image={agent.avatar} />}
            title={agent.name}
            description={agent.status}
          />
        }
        classNames={{ box: "gap-0" }}
        scrolled={above}
        leading={onBack && <TopBarBack onPress={onBack} />}
        trailing={<IconButton icon={EllipsisIcon} onPress={onMore} />}
      />
      <View className="flex-1">
        <FlatList
          ref={list}
          inverted
          data={rows}
          keyExtractor={({ id }) => id}
          // 来了新消息：停在最新一条的跟着往上滚，正在看旧消息的留在原处
          maintainVisibleContentPosition={{ minIndexForVisible: 0, autoscrollToTopThreshold: AWAY }}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          onScroll={({ nativeEvent }) => {
            measure({ offset: nativeEvent.contentOffset.y });
            if (position) position.current = nativeEvent.contentOffset.y;
          }}
          onLayout={({ nativeEvent }) => measure({ viewport: nativeEvent.layout.height })}
          onContentSizeChange={(_width, content) => {
            measure({ content });
            if (start.current > 0)
              list.current?.scrollToOffset({ offset: start.current, animated: false });
            start.current = 0;
          }}
          // 消息少的时候从上面开始排。倒着排时，paddingTop 是最下面
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "flex-end",
            paddingTop: 8,
            ...sides,
          }}
          ListHeaderComponent={
            <View>
              {typing && (
                <MessageBubble side="other" type="typing" {...introduce(agent)} className="pt-4" />
              )}
              {notice &&
                (notice.action ? (
                  <ChatNotice
                    type="action"
                    text={notice.text}
                    action={notice.action.label}
                    onPress={notice.action.onPress}
                    className="pt-4"
                  />
                ) : (
                  <ChatNotice type="system" text={notice.text} className="pt-4" />
                ))}
            </View>
          }
          renderItem={({ item }) => (
            <View style={{ paddingTop: item.gap }}>
              {item.time !== undefined ? (
                <ChatNotice text={item.time} />
              ) : (
                <Message
                  message={item.message}
                  grouped={item.grouped}
                  ended={ended}
                  onAsk={onSend}
                  onResend={onResend}
                  onCancel={onCancel}
                  onOpen={onOpen}
                />
              )}
            </View>
          )}
        />
        <NewMessages count={unread} onPress={toLatest} />
      </View>
      <Composer
        initialDraft={initialDraft}
        onDraftChange={onDraftChange}
        startWriting={startWriting}
        ended={ended}
        covering={below}
        onSend={onSend}
        onAdd={() => {
          Keyboard.dismiss();
          setAdding(true);
        }}
      />
      <ActionSheet
        visible={adding}
        onClose={() => setAdding(false)}
        footer={<Button variant="secondary" label="取消" onPress={() => setAdding(false)} />}
      >
        <ActionSheetItem label="图片" icon={ImageIcon} onPress={onAddImage} />
        <ActionSheetItem label="文件" icon={FileTextIcon} onPress={onAddFile} />
      </ActionSheet>
    </View>
  );
}

/** 一组里的第一条：带头像和名字 */
function introduce({ name, initial = name, avatar }: ChatPerson) {
  return { avatar: <Avatar name={initial} image={avatar} />, header: name };
}

function Message({
  message,
  grouped,
  ended,
  onAsk,
  onResend,
  onCancel,
  onOpen,
}: { message: ChatMessage; grouped: boolean; onAsk: (question: string) => void } & Pick<
  ChatPageProps,
  "ended" | "onResend" | "onCancel" | "onOpen"
>) {
  if (message.from === "system") return <ChatNotice type="system" text={message.text} />;
  // 文字点了没有反应，图片和文件才能打开
  const content =
    message.type === "image" || message.type === "file"
      ? { ...message, onPress: () => onOpen(message.id) }
      : { text: message.text };
  if (message.from === "self") {
    return (
      <MessageBubble
        {...content}
        side="self"
        state={message.state}
        progress={message.progress}
        onResend={() => onResend(message.id)}
        onCancel={() => onCancel(message.id)}
      />
    );
  }
  return (
    <>
      <MessageBubble {...content} {...(!grouped && introduce(message.from))} side="other" />
      {message.questions && (
        <View className="gap-2 pl-12 pt-4">
          {message.questions.map((question) => (
            <Chip
              key={question}
              label={question}
              disabled={ended}
              onPress={() => onAsk(question)}
            />
          ))}
        </View>
      )}
    </>
  );
}

/** 看旧消息时来了新的，浮在输入栏上方，点了才滚下去 */
function NewMessages({ count, onPress }: { count: number; onPress: () => void }) {
  const { mounted, progress } = usePresence(count > 0);
  const fade = useAnimatedStyle(() => ({ opacity: progress.get() }));
  // 淡出时沿用最后一次的条数
  const [shown, setShown] = useState(count);
  if (count > 0 && shown !== count) setShown(count);
  if (!mounted) return null;
  return (
    <Animated.View
      pointerEvents={count > 0 ? "box-none" : "none"}
      style={[{ position: "absolute", left: 16, right: 16, bottom: 8 }, fade]}
    >
      <ChatNotice type="action" text={`${shown} 条新消息`} action="查看" onPress={onPress} />
    </Animated.View>
  );
}

/** 正在写的字放在这里，打字时上面的消息不用跟着重画 */
function Composer({
  initialDraft = "",
  onDraftChange,
  startWriting,
  ended,
  covering,
  onSend,
  onAdd,
}: Pick<ChatPageProps, "initialDraft" | "onDraftChange" | "startWriting" | "ended" | "onSend"> & {
  covering: boolean;
  onAdd: () => void;
}) {
  const [draft, setDraft] = useState(initialDraft);
  const write = (text: string) => {
    setDraft(text);
    onDraftChange?.(text);
  };
  return (
    <MessageInput
      value={draft}
      onChangeText={write}
      onSend={() => {
        onSend(draft.trim());
        write("");
      }}
      onAdd={onAdd}
      disabled={ended}
      placeholder={ended ? "会话已结束" : "输入消息"}
      covering={covering}
      // 页面还在切入时，Android 不理会 focus()，键盘弹不出来
      autoFocus={startWriting}
    />
  );
}
