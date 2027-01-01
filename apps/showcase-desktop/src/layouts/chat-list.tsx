import { Mail, MailOpen, Trash2 } from "lucide-react";
import { type ReactNode, useMemo } from "react";
import { Avatar } from "@ui/desktop/avatar";
import { Badge } from "@ui/desktop/badge";
import { ContextMenu } from "@ui/desktop/context-menu";
import { MenuDivider, MenuItem } from "@ui/desktop/dropdown-menu";
import { List, ListDescription, ListRow, ListTitle } from "@ui/desktop/list-item";
import { type Conversation, previewText } from "./chat";
import type { Chat } from "./use-chat";
import { recentText } from "./when-text";

/** 会话列表。方向键换会话，光标留在列表里；点一个、按回车，光标去输入框 */
export function ChatList({
  chat: { conversations, selected: id, conversation, now },
  shown,
  empty,
  onSelect,
  onPick,
  onUnreadChange,
  onRemove,
}: {
  chat: Chat;
  /** 筛选、搜索以后剩下的 */
  shown: readonly Conversation[];
  empty: ReactNode;
  onSelect: (id: string) => void;
  /** 点了、按回车选定了这一个，接着就要写 */
  onPick: (id: string) => void;
  onUnreadChange: (id: string, unread: boolean) => void;
  onRemove: (conversation: Conversation) => void;
}) {
  const items = useMemo(
    () => shown.map((one) => ({ ...one, key: one.id, label: one.name })),
    [shown],
  );
  const selected = useMemo(() => new Set(id ? [id] : []), [id]);
  return (
    <ContextMenu
      width="sm"
      menu={() =>
        conversation && (
          <>
            <MenuItem
              icon={conversation.unread ? MailOpen : Mail}
              onSelect={() => onUnreadChange(conversation.id, !conversation.unread)}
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
      <List
        label="会话"
        items={items}
        lines={2}
        padded
        keepSelected
        multiple={false}
        plainNames
        selected={selected}
        onSelectedChange={([id]) => id && onSelect(id)}
        onItemClick={onPick}
        onOpen={() => id && onPick(id)}
        onDelete={() => conversation && onRemove(conversation)}
        hidden={(key) => conversations.some(({ id }) => id === key)}
        empty={empty}
        className="min-h-0 flex-1"
      >
        {(one) => (
          <ListRow
            leading={<Avatar name={one.name} src={one.src} />}
            trailing={one.messages.length ? recentText(one.messages.at(-1)?.at ?? now, now) : ""}
            badge={one.unread && <Badge type="dot" />}
          >
            <ListTitle>{one.name}</ListTitle>
            {one.unread && <span className="sr-only">没看过</span>}
            <ListDescription>{previewText(one)}</ListDescription>
          </ListRow>
        )}
      </List>
    </ContextMenu>
  );
}
