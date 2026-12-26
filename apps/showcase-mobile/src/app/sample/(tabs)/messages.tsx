import { useScrollToTop } from "expo-router";
import { useRef } from "react";
import { toast } from "@/components/ui/toast";
import { useDetails, useOpenDetail } from "../../../details";
import { MessagesPage } from "../../../layouts/messages";
import { wait } from "../../../layouts/sample-load";
import { soon } from "../../../soon";
import { useTalks } from "../../../talks";

export default function MessagesScreen() {
  const { messages, remove } = useTalks();
  const { setOpened } = useDetails();
  const open = useOpenDetail("messages");
  const ref = useRef<{ scrollToTop: () => void }>(null);
  useScrollToTop(ref);
  return (
    <MessagesPage
      ref={ref}
      messages={messages}
      onRefresh={() => wait(1500)}
      loadMore="end"
      onSearch={soon}
      onNotifications={soon}
      onOpen={({ name }) => open({ name: "chat", params: { person: name } })}
      onRead={({ name }) => toast.text(`${name}的消息已读`)}
      onDelete={({ name }) => {
        remove(name);
        toast.success(`已删除和${name}的对话`);
        // 正在右边一栏看的就是这个人，一起关掉
        setOpened((before) =>
          before.messages?.params?.person === name ? { ...before, messages: undefined } : before,
        );
      }}
    />
  );
}
