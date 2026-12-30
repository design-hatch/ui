import { ChatNotice } from "@ui/mobile-soft/chat-notice";
import { toast } from "@ui/mobile-soft/toast";
import { Section } from "../../../section";

export function ChatNoticeDemo() {
  return (
    <Section title="会话提示">
      <ChatNotice text="今天 14:32" />
      <ChatNotice type="system" text="客服小林已接入" />
      <ChatNotice
        type="action"
        text="会话已结束"
        action="评价服务"
        onPress={() => toast.text("点了评价服务")}
      />
      <ChatNotice
        type="action"
        text="前面还有 3 人，约 2 分钟"
        action="取消排队"
        onPress={() => toast.text("点了取消排队")}
      />
    </Section>
  );
}
