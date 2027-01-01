import { type ReactNode, useEffect, useRef, useState } from "react";
import { FlatList, Keyboard, View } from "react-native";
import { ActionSheet, ActionSheetItem } from "@ui/mobile-soft/action-sheet";
import { Avatar } from "@ui/mobile-soft/avatar";
import { Button } from "@ui/mobile-soft/button";
import { ChatNotice } from "../../components/chat-notice";
import { CopyIcon, FileTextIcon, ImageIcon } from "@ui/mobile-soft/icons";
import { MessageBubble } from "../../components/message-bubble";
import { MessageInput } from "../../components/message-input";
import { Overlay } from "@ui/mobile-soft/overlay";
import { Text } from "@ui/mobile-soft/text";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useSides } from "@ui/mobile-soft/use-sides";
import { BarHeading } from "../../components/bar-heading";
import { SAMPLE_IMAGE } from "../../sample-image";
import { InPage } from "../../pane";
import { Section } from "../../section";

const nothing = () => {};

/** 示例排在页面中间，不用让出安全区和键盘；左右铺满屏幕 */
function State({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="gap-2">
      <Text className="text-soft-xs text-soft-text-secondary">{label}</Text>
      <InPage>
        <View className="-mx-4">{children}</View>
      </InPage>
    </View>
  );
}

type Message = {
  id: number;
  from: "self" | "other" | "notice";
  kind: "text" | "image" | "file" | "typing";
  text: string;
  state?: "sent" | "sending" | "failed";
  progress?: number;
};

const FIRST: Message[] = [
  { id: 1, from: "notice", kind: "text", text: "今天 14:34，小林已接入" },
  { id: 2, from: "other", kind: "text", text: "你好，请问有什么可以帮你？" },
  { id: 3, from: "self", kind: "text", text: "想把周五下午的预约改到下周一上午" },
  { id: 4, from: "other", kind: "text", text: "有的，下周一 10:00 有空位。" },
  { id: 5, from: "other", kind: "file", text: "预约说明.pdf" },
];

/** 聊天页：最新一条紧挨输入栏。写“失败”会发不出去一次，其余的发完对方会回一句 */
function Chat({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState(FIRST);
  const [text, setText] = useState("");
  const [adding, setAdding] = useState(false);
  const [away, setAway] = useState(false);
  const lastId = useRef(FIRST.length);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (time: number, run: () => void) => timers.current.push(setTimeout(run, time));

  const update = (id: number, change: Partial<Message>) =>
    setMessages((all) => all.map((each) => (each.id === id ? { ...each, ...change } : each)));
  const add = (message: Omit<Message, "id">) => {
    lastId.current += 1;
    const id = lastId.current;
    setMessages((all) => [...all, { ...message, id }]);
    return id;
  };
  const answer = () => {
    const id = add({ from: "other", kind: "typing", text: "" });
    later(2000, () => update(id, { kind: "text", text: "好的，收到。" }));
  };
  const deliver = (id: number, kind: Message["kind"], fails: boolean) => {
    update(id, { state: "sending", progress: 0 });
    if (kind === "file") {
      [25, 50, 75].forEach((progress, index) =>
        later((index + 1) * 400, () => update(id, { progress })),
      );
    }
    later(kind === "file" ? 1600 : 1000, () => {
      update(id, { state: fails ? "failed" : "sent" });
      if (!fails) answer();
    });
  };
  const send = (kind: Message["kind"], content: string) => {
    const id = add({ from: "self", kind, text: content, state: "sending" });
    deliver(id, kind, content.includes("失败"));
  };

  const sides = useSides(16);
  const bubble = (message: Message) => {
    const { id, kind, text: content, from } = message;
    const body =
      kind === "image"
        ? ({ type: "image", image: SAMPLE_IMAGE } as const)
        : kind === "file"
          ? ({ type: "file", file: { name: content, size: 2_400_000 } } as const)
          : ({ type: "text", text: content } as const);
    const menu = [[{ label: "复制", icon: CopyIcon, onPress: nothing }]];
    if (from === "self") {
      return (
        <MessageBubble
          side="self"
          {...body}
          state={message.state}
          progress={message.progress}
          onResend={() => deliver(id, kind, false)}
          menu={menu}
        />
      );
    }
    const grouped = messages[messages.indexOf(message) - 1]?.from === "other";
    const person = {
      side: "other",
      ...(!grouped && { avatar: <Avatar name="小林" />, header: "小林" }),
    } as const;
    return kind === "typing" ? (
      <MessageBubble {...person} type="typing" />
    ) : (
      <MessageBubble {...person} {...body} menu={menu} />
    );
  };

  return (
    <View className="flex-1 bg-soft-bg-page">
      <TopBar
        classNames={{ box: "gap-0", title: "pr-0" }}
        title={
          <BarHeading leading={<Avatar name="小林" />} title="小林" description="人工客服，在线" />
        }
        leading={<TopBarBack onPress={onClose} />}
      />
      <FlatList
        inverted
        data={[...messages].reverse()}
        keyExtractor={({ id }) => String(id)}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        onScroll={({ nativeEvent }) => setAway(nativeEvent.contentOffset.y > 4)}
        contentContainerStyle={{ ...sides, paddingVertical: 8 }}
        renderItem={({ item, index }) => {
          const before = messages[messages.length - index - 2];
          const together = item.from === "other" && before?.from === "other";
          return (
            <View className={before && (together ? "pt-2" : "pt-4")}>
              {item.from === "notice" ? (
                <ChatNotice type="system" text={item.text} />
              ) : (
                bubble(item)
              )}
            </View>
          );
        }}
      />
      <MessageInput
        value={text}
        onChangeText={setText}
        onSend={() => {
          send("text", text.trim());
          setText("");
        }}
        onAdd={() => {
          Keyboard.dismiss();
          setAdding(true);
        }}
        covering={away}
        testID="chat-input"
      />
      <ActionSheet
        visible={adding}
        onClose={() => setAdding(false)}
        footer={<Button variant="secondary" label="取消" onPress={() => setAdding(false)} />}
      >
        <ActionSheetItem label="图片" icon={ImageIcon} onPress={() => send("image", "")} />
        <ActionSheetItem
          label="文件"
          icon={FileTextIcon}
          onPress={() => send("file", "会议记录.pdf")}
        />
      </ActionSheet>
    </View>
  );
}

export function MessageInputDemo() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const close = () => setOpen(false);
  return (
    <>
      <Section title="消息输入栏">
        <Button
          variant="elevated"
          label="打开聊天页"
          className="self-start"
          onPress={() => setOpen(true)}
        />
        <State label="可以输入，最多长到 5 行">
          <MessageInput
            avoidKeyboard={false}
            value={text}
            onChangeText={setText}
            onSend={() => setText("")}
            onAdd={nothing}
          />
        </State>
        <State label="多行">
          <MessageInput
            avoidKeyboard={false}
            value="想把周五下午的预约改到下周一上午，请问还有空位吗？"
            onChangeText={nothing}
            onSend={nothing}
            onAdd={nothing}
          />
        </State>
        <State label="写评论：没有添加，遮住内容">
          <MessageInput
            avoidKeyboard={false}
            covering
            placeholder="说点什么"
            value=""
            onChangeText={nothing}
            onSend={nothing}
          />
        </State>
        <State label="禁用">
          <MessageInput
            avoidKeyboard={false}
            disabled
            placeholder="会话已结束"
            value=""
            onChangeText={nothing}
            onSend={nothing}
            onAdd={nothing}
          />
        </State>
      </Section>
      <Overlay visible={open} onDismiss={close}>
        {() => <Chat onClose={close} />}
      </Overlay>
    </>
  );
}
