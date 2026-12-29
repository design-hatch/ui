import { ListFilter, MessageCircle, PanelRight, Search, SquarePen, Video } from "lucide-react";
import { type ReactNode, useEffect, useReducer, useRef, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { confirm } from "@/components/ui/dialog";
import { DropdownMenu, MenuChoices, MenuItem } from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { tabStopIn } from "@/components/ui/focus-return";
import { IconButton } from "@/components/ui/icon-button";
import { toast } from "@/components/ui/toast";
import type { ToolAnchor } from "@/components/ui/toolbar";
import { useShortcuts } from "@/components/ui/use-shortcut";
import {
  type ChatMessage,
  type Conversation,
  type ConversationFilter,
  filterConversations,
  messageText,
} from "./chat";
import { ChatComposer } from "./chat-composer";
import { ChatFind } from "./chat-find";
import { ChatInfo } from "./chat-info";
import { ChatList } from "./chat-list";
import { ChatThread, type ThreadHandle } from "./chat-thread";
import { useCommands } from "./commands";
import { ContentColumn } from "./content-column";
import { InspectorPane } from "./inspector-pane";
import { DetailToolbar, ListAndDetail, useOneAtATime } from "./list-and-detail";
import { DETAIL, GAP, INSPECTOR } from "./pane-widths";
import type { Chat } from "./use-chat";
import { useHere } from "./use-here";
import { useKept } from "./use-kept";
import { useRemembered } from "./use-remembered";
import { useNarrow } from "./use-window-width";

const FILTERS: readonly { value: ConversationFilter; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "unread", label: "未读" },
  { value: "group", label: "群聊" },
  { value: "person", label: "单聊" },
];

const isFlag = (value: unknown): value is boolean => typeof value === "boolean";
const isNames = (value: unknown): value is readonly string[] =>
  Array.isArray(value) && value.every((one) => typeof one === "string");

export type ChatPageProps = {
  /** useChat 返回的那一份 */
  chat: Chat;
  /** 窗口的搜索框里写的，搜会话和消息 */
  query?: string;
  onClearQuery?: () => void;
  /** 能和谁发起对话 */
  contacts: readonly string[];
  /** 谁正在写，写在哪个会话里 */
  typing?: { conversation: string; who: string };
  /** 正在重新连接 */
  connecting?: boolean;
  onReconnect: () => void;
  /** 打开文件、图片 */
  onOpen: (message: ChatMessage) => void;
  onForward: (message: ChatMessage) => void;
  onCall: (conversation: Conversation) => void;
};

/** 聊天：左边是会话，右边是聊天记录和输入栏。断线时多一条横幅，照样能看、能写 */
export function ChatPage({
  chat,
  query = "",
  onClearQuery,
  contacts,
  typing,
  connecting = false,
  onReconnect,
  onOpen,
  onForward,
  onCall,
}: ChatPageProps) {
  const { conversations, conversation, now } = chat;
  const [filter, setFilter] = useKept<ConversationFilter>("filter", "all");
  const shown = filterConversations(conversations, filter, query);
  const one = useOneAtATime();
  const input = useRef<HTMLTextAreaElement>(null);
  const thread = useRef<ThreadHandle>(null);
  const page = useRef<HTMLDivElement>(null);
  const here = useHere();
  const [finding, setFinding] = useState<ToolAnchor | null>(null);

  // 打开时、点了一个会话以后，光标在输入框里。换会话时输入框是新的，等画好再过去
  const wanted = useRef(true);
  const [, redraw] = useReducer((times: number) => times + 1, 0);
  useEffect(() => {
    const { current: field } = input;
    if (!wanted.current || !field) return;
    wanted.current = false;
    field.focus();
    // 接着写到一半的往下写
    field.setSelectionRange(field.value.length, field.value.length);
  });
  const write = () => {
    wanted.current = true;
    one.showDetail();
    redraw();
  };

  // ⌘1 到 ⌘9：列表里的第几个
  useShortcuts(
    Array.from({ length: 9 }, (_, index) => ({
      shortcut: `mod+${index + 1}` as const,
      run: () => {
        const next = shown[index];
        if (!next) return;
        chat.select(next.id);
        write();
      },
    })),
  );

  // 放不下三样时，打开资料就先收起列表
  const [infoWanted, setInfoWanted] = useRemembered("chat-info", false, isFlag);
  const [muted, setMuted] = useRemembered("chat-muted", [], isNames);
  const tight = useNarrow("panes");
  const infoShown = infoWanted && !!conversation;
  const toggleInfo = () => setInfoWanted(!infoWanted);
  useCommands({
    inspector: { checked: infoShown, disabled: !conversation, run: toggleInfo },
  });

  const removeConversation = (target: Conversation) =>
    void confirm({
      danger: true,
      title: `删除和“${target.name}”的对话？`,
      description: "只删除你这边的聊天记录，不能恢复。",
      primary: {
        label: "删除对话",
        onClick: async () => {
          const reason = await chat.removeConversation(target);
          if (reason && !here.current) toast.error(`没有删除对话：${reason}`);
          return reason;
        },
      },
      focusAfterClose: () => tabStopIn(page.current),
    });

  const removeMessage = (id: string, message: ChatMessage) => {
    const back = message.mine && !message.state;
    void confirm({
      danger: true,
      title: back ? "撤回这条消息？" : "删除这条消息？",
      description: back
        ? "撤回以后，大家都看不到它了。"
        : message.state
          ? "它还没有发出去，删除后不能恢复。"
          : "只在你这边删除，别人还看得到。",
      primary: {
        label: back ? "撤回" : "删除",
        onClick: async () => {
          const reason = await chat.removeMessage(id, message);
          if (reason && !here.current) toast.error(`没有${back ? "撤回" : "删除"}消息：${reason}`);
          return reason;
        },
      },
      focusAfterClose: () => input.current,
    });
  };

  const copy = async (message: ChatMessage) => {
    // 只选中了里面几个字时，复制选中的
    const picked = getSelection();
    const row = picked?.anchorNode?.parentElement?.closest("[data-message]");
    const text =
      (row?.getAttribute("data-message") === message.id && picked?.toString()) ||
      messageText(message);
    try {
      await navigator.clipboard.writeText(text);
      toast.success("已复制");
    } catch {
      toast.error("没有复制，请选中文字后用快捷键");
    }
  };

  const nothing: ReactNode =
    query.trim() || filter !== "all" ? (
      <EmptyState
        type="no-result"
        size="sm"
        announce
        title="没有找到会话"
        description={
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setFilter("all");
              onClearQuery?.();
            }}
          >
            清空条件
          </Button>
        }
      />
    ) : (
      <EmptyState size="sm" title="还没有会话" description="点右上角的笔发起一个。" />
    );

  const detail = (
    <ContentColumn
      plain
      toolbar={
        <DetailToolbar
          onBack={one.onBack}
          title={conversation?.name ?? "消息"}
          count={conversation?.members && `${conversation.members.length} 人`}
          tools={
            conversation && [
              { key: "find", icon: Search, label: "查找消息", onSelect: setFinding },
              {
                key: "call",
                icon: Video,
                label: "视频通话",
                onSelect: () => onCall(conversation),
              },
              {
                key: "info",
                icon: PanelRight,
                label: "会话资料",
                shortcut: "mod+alt+i",
                selected: infoShown,
                onSelect: toggleInfo,
                pinned: true,
              },
            ]
          }
        />
      }
      banner={
        !chat.online && (
          <Banner
            tone="warning"
            title="连接断开，正在重新连接…"
            action={
              <Button variant="ghost" size="sm" loading={connecting} onClick={onReconnect}>
                重新连接
              </Button>
            }
          />
        )
      }
    >
      {conversation ? (
        <>
          <ChatThread
            key={conversation.id}
            handle={thread}
            messages={conversation.messages}
            now={now}
            typing={typing?.conversation === conversation.id ? typing.who : undefined}
            onReply={({ id }) => {
              chat.setDraft(conversation.id, { replyTo: id });
              write();
            }}
            onCopy={(message) => void copy(message)}
            onForward={onForward}
            onRetry={({ id }) => chat.retry(conversation.id, id)}
            onRemove={(message) => removeMessage(conversation.id, message)}
            onOpen={onOpen}
          />
          <ChatComposer key={`write-${conversation.id}`} chat={chat} input={input} />
          <ChatFind
            messages={conversation.messages}
            now={now}
            anchor={finding}
            onClose={() => setFinding(null)}
            onJump={(id) => {
              setFinding(null);
              thread.current?.jumpTo(id);
            }}
          />
        </>
      ) : (
        <div className="flex flex-1 items-center">
          <EmptyState
            icon={MessageCircle}
            title="没有选中会话"
            description="从左边选一个，或者发起新的对话。"
          />
        </div>
      )}
    </ContentColumn>
  );

  return (
    <div ref={page} className="contents">
      <ListAndDetail
        name="chat-list"
        title="消息"
        one={one}
        hideList={infoShown && tight}
        rest={DETAIL + (infoShown ? GAP + INSPECTOR[0] : 0)}
        tools={
          <>
            <DropdownMenu
              width="sm"
              trigger={
                <IconButton
                  icon={ListFilter}
                  label="筛选"
                  selected={filter !== "all" || undefined}
                />
              }
            >
              <MenuChoices options={FILTERS} value={filter} onValueChange={setFilter} />
            </DropdownMenu>
            <DropdownMenu width="sm" trigger={<IconButton icon={SquarePen} label="发起对话" />}>
              {contacts.map((name) => (
                <MenuItem
                  key={name}
                  onSelect={() => {
                    chat.start(name);
                    setFilter("all");
                    onClearQuery?.();
                    write();
                  }}
                >
                  {name}
                </MenuItem>
              ))}
            </DropdownMenu>
          </>
        }
        list={
          <ChatList
            chat={chat}
            shown={shown}
            empty={nothing}
            onPick={write}
            onRemove={removeConversation}
          />
        }
        detail={detail}
      />
      {conversation && !(one.narrow && one.view === "list") && (
        <InspectorPane shown={infoShown} squeezed>
          <ChatInfo
            conversation={conversation}
            width={INSPECTOR[0]}
            muted={muted.includes(conversation.id)}
            onMutedChange={(next) =>
              setMuted(
                next ? [...muted, conversation.id] : muted.filter((id) => id !== conversation.id),
              )
            }
            onOpen={onOpen}
          />
        </InspectorPane>
      )}
    </div>
  );
}
