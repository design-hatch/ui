import { type ReactNode, useEffect, useState } from "react";
import { View } from "react-native";
import type { ContextMenuProps } from "@ui/mobile-soft/context-menu";
import { CopyIcon, TrashIcon } from "@ui/mobile-soft/icons";
import { Avatar } from "@ui/mobile-soft/avatar";
import { MessageBubble } from "@ui/mobile-soft/message-bubble";
import { Text } from "@ui/mobile-soft/text";
import { toast } from "@ui/mobile-soft/toast";
import { SheetIcon } from "../../../sample-icons";
import { BROKEN_IMAGE, SAMPLE_IMAGE } from "../../../sample-image";
import { Section } from "../../../section";

const FILE = { name: "会议记录.pdf", size: 2_400_000 };
const MENU: ContextMenuProps["groups"] = [
  [{ label: "复制", icon: CopyIcon, onPress: () => toast.text("点了复制") }],
  [{ label: "删除", icon: TrashIcon, danger: true, onPress: () => toast.text("点了删除") }],
];

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="gap-4 pt-2">
      <Text className="text-soft-xs text-soft-text-secondary">{label}</Text>
      {children}
    </View>
  );
}

/** 点重发：先变成发送中，再发出去 */
function useResend() {
  const [state, setState] = useState<"failed" | "sending" | "sent">("failed");
  useEffect(() => {
    if (state !== "sending") return;
    const timer = setTimeout(() => setState("sent"), 1500);
    return () => clearTimeout(timer);
  }, [state]);
  return { state, onResend: () => setState("sending") };
}

/** 正在发的文件：进度往前走，能取消，取消以后变成没发出去 */
function SendingFile() {
  const [state, setState] = useState<"failed" | "sending" | "sent">("sending");
  const [progress, setProgress] = useState(30);
  useEffect(() => {
    if (state !== "sending") return;
    const timer = setInterval(() => setProgress((value) => (value + 5) % 100), 800);
    return () => clearInterval(timer);
  }, [state]);
  return (
    <MessageBubble
      side="self"
      type="file"
      file={{ name: "预算表.xlsx", size: 860_000, icon: SheetIcon }}
      state={state}
      progress={progress}
      onCancel={() => setState("failed")}
      onResend={() => setState("sending")}
    />
  );
}

export function MessageBubbleDemo() {
  const text = useResend();
  const image = useResend();
  const file = useResend();
  return (
    <Section title="消息气泡">
      <Group label="对方：第一条带头像和名称，接着发的不重复。长按文字、图片、文件都有菜单">
        <View className="gap-2">
          <MessageBubble
            side="other"
            speaker="小林"
            avatar={<Avatar name="小林" />}
            header="小林"
            text="你好，请问有什么可以帮你？"
            menu={MENU}
          />
          <MessageBubble
            side="other"
            speaker="小林"
            type="image"
            image={SAMPLE_IMAGE}
            description="示例图片"
            onPress={() => toast.text("打开图片")}
            menu={MENU}
          />
          <MessageBubble
            side="other"
            speaker="小林"
            type="file"
            file={FILE}
            onPress={() => toast.text("打开文件")}
            menu={MENU}
          />
          <MessageBubble
            side="other"
            speaker="小林"
            text="很长的消息会换行，气泡最宽是屏幕的四分之三，超过一行时左边对齐。"
            menu={MENU}
          />
        </View>
        <MessageBubble
          side="other"
          speaker="小林"
          avatar={<Avatar name="小林" image={SAMPLE_IMAGE} />}
          header="小林"
          type="typing"
        />
        <MessageBubble
          side="other"
          speaker="智能助手"
          avatar={<Avatar name="助" />}
          header="智能助手"
          text="头像和名字自己放"
        />
      </Group>
      <Group label="自己：已发送、已读、发送中">
        <MessageBubble side="self" text="我想修改预约时间" menu={MENU} testID="self-sent" />
        <MessageBubble
          side="self"
          text="想把周五下午的预约改到下周一上午，请问还有空位吗？"
          read
          menu={MENU}
        />
        <MessageBubble side="self" text="我想修改预约时间" state="sending" />
        <MessageBubble side="self" type="image" image={SAMPLE_IMAGE} state="sending" />
        <SendingFile />
        <MessageBubble side="self" type="image" image={SAMPLE_IMAGE} menu={MENU} />
        <MessageBubble side="self" type="file" file={FILE} />
      </Group>
      <Group label="自己：没发出去，点提示重发">
        <MessageBubble side="self" text="我想修改预约时间" menu={MENU} {...text} />
        <MessageBubble side="self" type="image" image={SAMPLE_IMAGE} {...image} />
        <MessageBubble side="self" type="file" file={FILE} {...file} />
      </Group>
      <Group label="图片加载中、加载失败">
        <View className="gap-2">
          <MessageBubble
            side="other"
            speaker="小林"
            avatar={<Avatar name="小林" />}
            header="小林"
            type="image"
            image={null}
          />
          <MessageBubble side="other" speaker="小林" type="image" image={BROKEN_IMAGE} />
        </View>
      </Group>
    </Section>
  );
}
