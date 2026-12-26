import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { IconComponent } from "@/components/ui/lib";
import { MessageItem, MessageList } from "@/components/ui/message-item";
import type { RenderLink } from "@/components/ui/nav-link";
import { Tag } from "@/components/ui/tag";
import { toast } from "@/components/ui/toast";
import { type Decided, type Decision, verbOf } from "./approval-progress.ts";
import type { Request } from "./attempt";
import { timeAgo } from "./content-filter";
import type { MessageKind } from "./message-tabs.ts";
import { RejectDialog } from "./reject-dialog";
import { usePending } from "./use-pending";

export type Message = {
  id: string;
  kind: MessageKind;
  /** 谁发的。系统消息另外传 icon */
  from: string;
  icon?: IconComponent;
  title: string;
  description: string;
  /** 2026-12-23 14:20 这样的写法 */
  time: string;
  unread?: boolean;
  /** 要审批的，已经处理过了 */
  decided?: Decided;
  /** 点了去哪里。没有地址的由 onOpen 决定 */
  href?: string;
};

/** 消息页和铃铛里都要的 */
export type MessageSource = {
  /** 从新到旧 */
  messages: readonly Message[];
  now: string;
  /** 点开一条：标为已读，再去对应的页面 */
  onOpen: (message: Message) => void;
  /** 全部标为已读，没成功时返回原因 */
  onReadAll: Request;
  /** 直接在消息里同意或拒绝，没成功时返回原因 */
  onDecide: Request<[message: Message, decision: Decision]>;
  renderLink?: RenderLink;
};

/** 一列消息。要审批的直接在这里处理，处理完按钮变成结果，焦点回到这条消息上 */
export function MessageEntries({
  messages,
  now,
  onOpen,
  onDecide,
  onDeciding,
  renderLink,
  className,
}: Omit<MessageSource, "onReadAll"> & {
  /** 马上要处理这一条。处理完它就不算“待处理”了，要先记下来，留在原来的地方 */
  onDeciding?: (message: Message) => void;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const deciding = usePending();
  const [rejecting, setRejecting] = useState<Message>();
  /** 正在拒绝第几条。对话框关掉时 rejecting 已经空了，焦点靠它找回来 */
  const row = useRef(0);

  const decide = async (message: Message, decision: Decision) => {
    onDeciding?.(message);
    const reason = await deciding.run(message.id, () => onDecide(message, decision));
    if (reason !== undefined) return reason;
    toast.success(`已${verbOf(decision)}：${message.title}`);
  };
  const approve = async (message: Message) => {
    const reason = await decide(message, { passed: true });
    if (reason) toast.error(`没有同意：${reason}`);
  };

  return (
    <div ref={box}>
      <MessageList className={className}>
        {messages.map((message, index) => {
          const { id, kind, from, icon, title, description, time, unread, decided, href } = message;
          const busy = deciding.has(id);
          return (
            <MessageItem
              key={id}
              title={title}
              description={description}
              time={timeAgo(time, now)}
              avatar={{ name: from, icon }}
              unread={unread}
              href={href}
              renderLink={renderLink}
              onClick={() => onOpen(message)}
              actions={
                kind === "approval" &&
                (decided ? (
                  <Tag size="sm" tone={decided.passed ? "success" : "error"}>
                    已{verbOf(decided)}
                  </Tag>
                ) : (
                  <>
                    <Button size="sm" loading={busy} onClick={() => approve(message)}>
                      同意
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy}
                      onClick={() => {
                        row.current = index;
                        setRejecting(message);
                      }}
                    >
                      拒绝
                    </Button>
                  </>
                ))
              }
            />
          );
        })}
      </MessageList>
      <RejectDialog
        target={rejecting && { by: rejecting.from }}
        onClose={() => setRejecting(undefined)}
        onReject={async (rejection) =>
          rejecting && decide(rejecting, { passed: false, ...rejection })
        }
        focusAfterReject={() =>
          box.current?.querySelectorAll("li")[row.current]?.querySelector<HTMLElement>("a, button")
        }
      />
    </div>
  );
}
