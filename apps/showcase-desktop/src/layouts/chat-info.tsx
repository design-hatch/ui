import { FileText } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { List, ListItem } from "@/components/ui/list-item";
import {
  PropertyGroup,
  PropertyPanel,
  PropertyRow,
  PropertySwitch,
} from "@/components/ui/property-panel";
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
    <PropertyPanel aria-label="会话资料" width={width} className="h-full">
      <PropertyGroup title="通知">
        <PropertyRow label="免打扰" end>
          <PropertySwitch label="免打扰" checked={muted} onCheckedChange={onMutedChange} />
        </PropertyRow>
      </PropertyGroup>
      <PropertyGroup title={members ? `成员 ${members.length}` : "成员"}>
        <ul className="flex flex-col gap-2">
          {(members ?? [name]).map((one) => (
            <li key={one} className="flex items-center gap-2 text-ui-sm text-ui-text-primary">
              <Avatar name={one} size="sm" />
              <span className="min-w-0 truncate">{one}</span>
            </li>
          ))}
        </ul>
      </PropertyGroup>
      <PropertyGroup title="文件">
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
      </PropertyGroup>
    </PropertyPanel>
  );
}
