import { useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ChatNotice } from "@/components/ui/chat-notice";
import { MessageBubble } from "@/components/ui/message-bubble";
import { MessageInput } from "@/components/ui/message-input";
import { Row } from "../../row";

const NOTICE_START = Array.from({ length: 8 }, (_, index) => `第 ${index + 1} 条消息`);

/** 往上翻以后点“对方发一条”，出现提示；点它或者自己滚到底，提示消失 */
function NoticeTry() {
  const list = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState(NOTICE_START);
  const [unseen, setUnseen] = useState(0);
  const [draft, setDraft] = useState("");
  /** 停在最下面时，来了新的跟着滚；正在看旧的就不动 */
  const atEnd = useRef(true);
  const toEnd = () => list.current?.scrollTo({ top: list.current.scrollHeight });
  useLayoutEffect(() => {
    if (atEnd.current) toEnd();
  }, [messages]);
  const add = (text: string) => setMessages((all) => [...all, text]);
  return (
    <div className="flex w-120 flex-col gap-3">
      <div className="relative">
        <div
          ref={list}
          role="log"
          aria-label="消息"
          tabIndex={0}
          onScroll={({ currentTarget: { scrollHeight, scrollTop, clientHeight } }) => {
            atEnd.current = scrollHeight - scrollTop - clientHeight < 8;
            if (atEnd.current) setUnseen(0);
          }}
          className="relative flex h-70 flex-col gap-4 overflow-y-auto p-1"
        >
          <ChatNotice text="今天 14:28" />
          <ChatNotice type="system" text="张三 邀请 王五 加入了会话" />
          {messages.map((text, index) => (
            <MessageBubble key={index} from="other" name="李四" time="14:28">
              {text}
            </MessageBubble>
          ))}
        </div>
        {unseen > 0 && (
          <ChatNotice
            type="new"
            text={`${unseen} 条新消息`}
            onClick={toEnd}
            className="absolute inset-x-0 bottom-0"
          />
        )}
      </div>
      <MessageInput
        value={draft}
        onValueChange={setDraft}
        aria-label="写给李四"
        onSend={(text) => {
          atEnd.current = true;
          add(text);
        }}
      />
      <Button
        variant="secondary"
        onClick={() => {
          add(`第 ${messages.length + 1} 条消息`);
          if (!atEnd.current) setUnseen(unseen + 1);
        }}
        className="self-start"
      >
        对方发一条
      </Button>
    </div>
  );
}

export function ChatNoticeDemo() {
  return (
    <>
      <Row label="时间">
        <ChatNotice text="今天 14:28" />
        <ChatNotice text="昨天 14:28" />
        <ChatNotice text="12 月 23 日 14:28" />
        <ChatNotice text="2025 年 12 月 23 日 14:28" />
      </Row>
      <Row label="系统消息">
        <ChatNotice type="system" text="张三 邀请 王五 加入了会话" />
        <ChatNotice
          type="system"
          text="张三 邀请 王五、赵六、一个名称特别特别长的人 和另外 12 个人 加入了会话"
          className="w-70"
        />
      </Row>
      <Row label="新消息">
        <ChatNotice type="new" text="3 条新消息" onClick={() => {}} />
        <ChatNotice type="new" text="99+ 条新消息" onClick={() => {}} />
      </Row>
      <Row label="走一遍">
        <NoticeTry />
      </Row>
    </>
  );
}
