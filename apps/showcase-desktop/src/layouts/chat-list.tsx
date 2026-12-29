import { Mail, MailOpen, Trash2 } from "lucide-react";
import { ContextMenu } from "@/components/ui/context-menu";
import { MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import { List, ListItem } from "@/components/ui/list-item";
import { type ReactNode, useMemo, useRef } from "react";
import { type Conversation, previewText } from "./chat";
import type { Chat } from "./use-chat";
import { recentText } from "./when-text";

/** 会话列表。方向键换会话，光标留在列表里；点一个、按回车，光标去输入框 */
export function ChatList({
  chat: { conversations, selected: id, conversation, now, select, setUnread },
  shown,
  empty,
  onPick,
  onRemove,
}: {
  chat: Chat;
  /** 筛选、搜索以后剩下的 */
  shown: readonly Conversation[];
  empty: ReactNode;
  /** 点了、按回车选定了这一个，接着就要写 */
  onPick: () => void;
  onRemove: (conversation: Conversation) => void;
}) {
  const items = useMemo(
    () => shown.map((one) => ({ ...one, key: one.id, label: one.name })),
    [shown],
  );
  const selected = useMemo(() => new Set(id ? [id] : []), [id]);

  const box = useRef<HTMLDivElement>(null);
  return (
    <ContextMenu
      width="sm"
      menu={() =>
        conversation && (
          <>
            <MenuItem
              icon={conversation.unread ? MailOpen : Mail}
              onSelect={() => setUnread(conversation.id, !conversation.unread)}
            >
              {conversation.unread ? "标为已读" : "标为未读"}
            </MenuItem>
            <MenuDivider />
            <MenuItem icon={Trash2} danger onSelect={() => onRemove(conversation)}>
              删除对话
            </MenuItem>
          </>
        )
      }
    >
      <div
        ref={box}
        className="flex min-h-0 flex-1 flex-col"
        onClick={({ target }) => {
          if ((target as Element).closest("[data-key]")) onPick();
        }}
      >
        <List
          label="会话"
          items={items}
          lines={2}
          inset
          keepSelected
          plainNames
          selected={selected}
          onSelectedChange={([id]) => id && select(id)}
          onOpen={onPick}
          onDelete={() => conversation && onRemove(conversation)}
          hidden={(key) => conversations.some(({ id }) => id === key)}
          empty={empty}
          className="min-h-0 flex-1"
        >
          {(one) => (
            <ListItem
              avatar={{ name: one.name, src: one.src }}
              title={one.name}
              description={previewText(one)}
              trailing={one.messages.length ? recentText(one.messages.at(-1)?.at ?? now, now) : ""}
              unread={one.unread}
            />
          )}
        </List>
      </div>
    </ContextMenu>
  );
}
