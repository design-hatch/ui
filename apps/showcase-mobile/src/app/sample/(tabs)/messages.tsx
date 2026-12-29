import { useRouter, useScrollToTop } from "expo-router";
import { useRef } from "react";
import { toast } from "@/components/ui/toast";
import { MessagesPage } from "../../../layouts/messages";
import { useDetails, useOpenDetail } from "../../../sample-app/details";
import { useNetwork } from "../../../sample-app/network";
import { useTalks } from "../../../sample-app/talks";
import { soon } from "../../../soon";

export default function MessagesScreen() {
  const router = useRouter();
  const { messages, remove } = useTalks();
  const { request } = useNetwork();
  const { setOpened } = useDetails();
  const open = useOpenDetail("messages");
  const ref = useRef<{ scrollToTop: () => void }>(null);
  useScrollToTop(ref);
  return (
    <MessagesPage
      ref={ref}
      messages={messages}
      onRefresh={() => request("messages", 1500)}
      loadMore="end"
      onSearch={() => router.push("/sample/search")}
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
