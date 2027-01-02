import { FileText } from "lucide-react";
import { Avatar } from "@ui/desktop/avatar";
import { List, ListItem } from "@ui/desktop/list-item";
import { InspectorGroup, Inspector, InspectorRow } from "@ui/desktop/inspector";
import { Switch } from "@ui/desktop/switch";
import type { ChatMessage, Conversation } from "./chat";
import { fileSize } from "./file-size";

/** 检查器里的会话资料：群里有谁、发过的文件、要不要提醒 */
export function ChatInfo({
  conversation: { name, members, messages },
  width,
  muted,
  onMutedChange,
  onOpen,
}: {
  conversation: Conversation;
  width: number;
  muted: boolean;
  onMutedChange: (muted: boolean) => void;
  onOpen: (message: ChatMessage) => void;
}) {
  const files = messages.filter(({ file }) => file).reverse();
  return (
    <Inspector aria-label="会话资料" width={width} className="h-full">
      <InspectorGroup title="通知">
        <InspectorRow
          label="免打扰"
          trailing={<Switch aria-label="免打扰" checked={muted} onCheckedChange={onMutedChange} />}
        />
      </InspectorGroup>
      <InspectorGroup title={members ? `成员 ${members.length}` : "成员"}>
        <ul className="flex flex-col gap-2">
          {(members ?? [name]).map((one) => (
            <li key={one} className="flex items-center gap-2 text-ui-sm text-ui-text-primary">
              <Avatar name={one} size="sm" />
              <span className="min-w-0 truncate">{one}</span>
            </li>
          ))}
        </ul>
      </InspectorGroup>
      <InspectorGroup title="文件">
        {files.length ? (
          <List label="文件" className="-mx-2">
            {files.map((message) => (
              <ListItem
                key={message.id}
                icon={FileText}
                title={message.file?.name}
                description={fileSize(message.file?.bytes ?? 0)}
                onClick={() => onOpen(message)}
              />
            ))}
          </List>
        ) : (
          <p className="text-ui-xs text-ui-text-secondary">还没有发过文件</p>
        )}
      </InspectorGroup>
    </Inspector>
  );
}
