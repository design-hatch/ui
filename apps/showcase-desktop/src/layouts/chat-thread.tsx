import { Copy, Ellipsis, Forward, Inbox, Reply, RotateCw, Trash2 } from "lucide-react";
import {
  memo,
  type ReactElement,
  type RefObject,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { ContextMenu } from "@ui/desktop/context-menu";
import { DropdownMenu, MenuDivider, MenuItem } from "@ui/desktop/dropdown-menu";
import { IconButton } from "@ui/desktop/icon-button";
import { cx } from "@ui/desktop/lib";
import { PageState } from "@ui/desktop/page-state";
import { ScrollArea } from "@ui/desktop/scroll-bar";
import { ChatNotice } from "../components/chat-notice";
import { MessageBubble } from "../components/message-bubble";
import { type ChatMessage, chatBlocks, countAfter, lastKept, messageText, sentText } from "./chat";
import { fileSize } from "./file-size";
import { fullText } from "./when-text";

/** 一次画多少条，翻到顶再接着往上画 */
const PAGE = 100;
/** 离最下面这么近，就当还在看最新的 */
const NEAR = 24;

export type MessageActions = {
  onReply: (message: ChatMessage) => void;
  onCopy: (message: ChatMessage) => void;
  onForward: (message: ChatMessage) => void;
  onRetry: (message: ChatMessage) => void;
  /** 自己发出去的是撤回，没发出去的和别人的是删除 */
  onRemove: (message: ChatMessage) => void;
  /** 点文件、点图片 */
  onOpen: (message: ChatMessage) => void;
};

export type ThreadHandle = {
  /** 滚到这一条，让它亮一下 */
  jumpTo: (id: string) => void;
};

/**
 * 聊天记录：最新的一条贴着底。正在看最新的，来了新消息跟着滚；往上翻着旧的，就不动，
 * 只说有几条新的。换会话时换 key
 */
export const ChatThread = memo(function ChatThread({
  messages,
  now,
  typing,
  handle,
  actions,
}: {
  /** 每次给同一个，不然每打一个字所有气泡都重画 */
  actions: MessageActions;
  messages: readonly ChatMessage[];
  now: string;
  /** 谁正在写 */
  typing?: string;
  handle: RefObject<ThreadHandle | null>;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  /** 正在看最新的 */
  const following = useRef(true);
  const [count, setCount] = useState(PAGE);
  /** 往上翻的时候看到哪一条为止，它后面的都是新的 */
  const [seen, setSeen] = useState<string>();
  const [marked, setMarked] = useState<string>();

  const toBottom = () => {
    const { current: box } = viewport;
    if (box) box.scrollTop = box.scrollHeight;
  };

  // 内容变高、窗口变矮、输入栏长高，都还贴着底
  useLayoutEffect(() => {
    toBottom();
    const observer = new ResizeObserver(() => {
      if (following.current) toBottom();
    });
    for (const element of [viewport.current, content.current])
      if (element) observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const last = messages.at(-1);
  const known = useRef(last?.id);
  useLayoutEffect(() => {
    if (known.current === last?.id) return;
    known.current = last?.id;
    // 自己刚发的，翻到哪里都回来看
    if (last?.mine && last.state === "sending") following.current = true;
    if (!following.current) return;
    setSeen(undefined);
    toBottom();
  }, [last]);

  const onScroll = () => {
    const { current: box } = viewport;
    if (!box) return;
    const near = box.scrollHeight - box.scrollTop - box.clientHeight <= NEAR;
    if (near) {
      setSeen(undefined);
      // 回到最下面，翻出来的旧消息就收起来
      setCount(PAGE);
    } else if (following.current) setSeen(last?.id);
    following.current = near;
    if (near) return;
    if (box.scrollTop < 200 && count < messages.length) showMore(count + PAGE);
  };

  // 看到的那一条被删了、撤回了，退到它前面还在的
  const before = useRef(messages);
  useLayoutEffect(() => {
    if (seen) setSeen(lastKept(before.current, messages, seen));
    before.current = messages;
  }, [messages]);

  /** 上面多画一些，正在看的那一条不动 */
  const fromBottom = useRef<number>(undefined);
  const showMore = (next: number) => {
    const { current: box } = viewport;
    if (box) fromBottom.current = box.scrollHeight - box.scrollTop;
    setCount(next);
  };
  useLayoutEffect(() => {
    const { current: box } = viewport;
    if (box && fromBottom.current !== undefined)
      box.scrollTop = box.scrollHeight - fromBottom.current;
    fromBottom.current = undefined;
  }, [count]);

  useImperativeHandle(handle, () => ({
    jumpTo(id) {
      const index = messages.findIndex((one) => one.id === id);
      if (index < 0) return;
      following.current = false;
      setSeen(last?.id);
      setCount(Math.max(count, messages.length - index + 20));
      setMarked(id);
    },
  }));
  useEffect(() => {
    if (!marked) return;
    content.current
      ?.querySelector(`[data-message="${CSS.escape(marked)}"]`)
      ?.scrollIntoView({ block: "center" });
    // 本来就在最下面时不会滚，也就没有滚动事件：自己看一眼是不是还贴着底
    onScroll();
    const timer = setTimeout(() => setMarked(undefined), 1600);
    return () => clearTimeout(timer);
  }, [marked]);

  const fresh = countAfter(messages, seen);
  const names = new Map(messages.map((message) => [message.id, message]));

  return (
    // 量这一块多高，消息少的时候也贴着底
    <div className="@container-[size] relative flex min-h-0 flex-1 flex-col">
      <ScrollArea
        label="聊天记录"
        viewportRef={viewport}
        onScroll={onScroll}
        className="min-h-0 flex-1"
      >
        <Menu messages={names} actions={actions}>
          <div
            ref={content}
            role="log"
            aria-label="消息"
            className="flex min-h-[100cqh] flex-col justify-end gap-4 px-3 pt-2 pb-3"
          >
            {messages.length === 0 && (
              <PageState
                icon={Inbox}
                title="还没有消息"
                message="在下面写点什么，发出去就开始了。"
                className="flex-1"
              />
            )}
            {chatBlocks(messages.slice(-count)).map((block) =>
              block.type === "time" ? (
                <ChatNotice key={block.key} text={fullText(block.at, now)} />
              ) : block.type === "system" ? (
                <ChatNotice key={block.key} type="system" text={block.text} />
              ) : (
                <div key={block.key} className="flex flex-col">
                  {block.messages.map((message, index, run) => (
                    <Row
                      key={message.id}
                      message={message}
                      quoted={message.replyTo ? names.get(message.replyTo) : undefined}
                      previous={run[index - 1]}
                      next={run[index + 1]}
                      marked={marked === message.id}
                      handle={handle}
                      actions={actions}
                    />
                  ))}
                </div>
              ),
            )}
            {typing && <MessageBubble from="other" name={typing} typing />}
          </div>
        </Menu>
      </ScrollArea>
      {fresh > 0 && (
        <ChatNotice
          type="new"
          text={`${fresh} 条新消息`}
          onClick={() => {
            following.current = true;
            setSeen(undefined);
            toBottom();
          }}
          className="absolute inset-x-3 bottom-0"
        />
      )}
    </div>
  );
});

/** 一条消息。它自己没变就不重画，消息再多，来一条新的也只画那一条 */
const Row = memo(function Row({
  message,
  quoted,
  previous,
  next,
  marked,
  handle,
  actions,
}: {
  message: ChatMessage;
  /** 它回复的那一条，删掉了就没有 */
  quoted?: ChatMessage;
  /** 同一个人连着发的，前一条和后一条 */
  previous?: ChatMessage;
  next?: ChatMessage;
  /** 正亮着 */
  marked: boolean;
  handle: RefObject<ThreadHandle | null>;
  actions: MessageActions;
}) {
  const { id, who, mine, at, text, file, image, replyTo, state, reason } = message;
  const open = () => actions.onOpen(message);
  const what = image
    ? { image, onOpen: open }
    : file
      ? { file: { name: file.name, size: fileSize(file.bytes) }, onOpen: open }
      : {
          children: text,
          quote: replyTo
            ? {
                name: quoted?.who ?? "",
                text: quoted ? messageText(quoted) : "原来的消息已经删除",
                onOpen: quoted && (() => handle.current?.jumpTo(quoted.id)),
              }
            : undefined,
        };
  const buttons = (
    <>
      {!state && (
        <IconButton icon={Reply} label="回复" size="sm" onClick={() => actions.onReply(message)} />
      )}
      {text && (
        <IconButton icon={Copy} label="复制" size="sm" onClick={() => actions.onCopy(message)} />
      )}
      <DropdownMenu
        width="sm"
        align={mine ? "end" : "start"}
        trigger={<IconButton icon={Ellipsis} label="更多" size="sm" />}
      >
        <MessageMenu message={message} {...actions} />
      </DropdownMenu>
    </>
  );
  // 连着发的几条下面写的一样时，只写在最后一条下面
  const status = sameStatus(message, next) ? undefined : sentText(message);
  return (
    <div
      data-message={id}
      className={cx(
        "rounded-ui-lg transition-colors duration-ui-normal",
        marked && "bg-ui-brand-muted forced-colors:outline",
        previous && (mine && !sameStatus(previous, message) ? "mt-4" : "mt-1"),
      )}
    >
      {mine ? (
        <MessageBubble
          from="self"
          state={state ?? "sent"}
          status={state === "failed" && reason ? `发送失败：${reason}，点图标重试` : status}
          onRetry={() => actions.onRetry(message)}
          actions={buttons}
          {...what}
        />
      ) : (
        <MessageBubble
          from="other"
          name={who}
          time={at.slice(11, 16)}
          following={!!previous}
          actions={buttons}
          {...what}
        />
      )}
    </div>
  );
});

const sameStatus = (one?: ChatMessage, next?: ChatMessage) =>
  !!one && !!next && !one.state && sentText(one) === sentText(next);

/** 在一条消息上点右键，和它旁边的“更多”一样 */
function Menu({
  messages,
  children,
  actions,
}: {
  messages: ReadonlyMap<string, ChatMessage>;
  children: ReactElement;
  actions: MessageActions;
}) {
  const message = useRef<ChatMessage>(undefined);
  return (
    <div
      onContextMenuCapture={(event) => {
        const row = (event.target as Element).closest("[data-message]");
        message.current = messages.get(row?.getAttribute("data-message") ?? "");
        if (message.current) return;
        // 空白处没有能做的，也不弹浏览器自己的
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      <ContextMenu
        width="sm"
        menu={() => message.current && <MessageMenu message={message.current} {...actions} />}
      >
        {children}
      </ContextMenu>
    </div>
  );
}

function MessageMenu({
  message,
  onReply,
  onCopy,
  onForward,
  onRetry,
  onRemove,
}: MessageActions & { message: ChatMessage }) {
  const { state, text, mine } = message;
  return (
    <>
      {state === "failed" && (
        <MenuItem icon={RotateCw} onSelect={() => onRetry(message)}>
          重新发送
        </MenuItem>
      )}
      <MenuItem icon={Reply} disabled={!!state} onSelect={() => onReply(message)}>
        回复
      </MenuItem>
      <MenuItem icon={Copy} disabled={!text} onSelect={() => onCopy(message)}>
        复制
      </MenuItem>
      <MenuItem icon={Forward} disabled={!!state} onSelect={() => onForward(message)}>
        转发
      </MenuItem>
      <MenuDivider />
      <MenuItem icon={Trash2} danger onSelect={() => onRemove(message)}>
        {mine && state !== "failed" ? "撤回" : "删除"}
      </MenuItem>
    </>
  );
}
