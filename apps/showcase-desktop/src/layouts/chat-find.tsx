import { useMemo, useState } from "react";
import { List, ListItem } from "@/components/ui/list-item";
import { Popover } from "@/components/ui/popover";
import { SearchField } from "@/components/ui/search-field";
import type { ToolAnchor } from "@/components/ui/toolbar";
import { type ChatMessage, messageText } from "./chat";
import { whenText } from "./when-text";

/** 最多列几条，再多就该换个词 */
const MAX = 50;

/** 在这个会话里查找：从工具栏的放大镜下面弹出，点一条就滚到那里 */
export function ChatFind({
  messages,
  now,
  anchor,
  onClose,
  onJump,
}: {
  messages: readonly ChatMessage[];
  now: string;
  /** 贴着哪个按钮，null 是没打开 */
  anchor: ToolAnchor | null;
  onClose: () => void;
  onJump: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const word = query.trim().toLocaleLowerCase();
  const found = useMemo(
    () =>
      word
        ? messages
            .filter((one) => !one.system && messageText(one).toLocaleLowerCase().includes(word))
            .reverse()
        : [],
    [messages, word],
  );
  return (
    <Popover
      aria-label="查找消息"
      align="end"
      open={!!anchor}
      onOpenChange={(open) => {
        if (open) return;
        setQuery("");
        onClose();
      }}
      anchor={anchor}
    >
      <SearchField placeholder="在这个会话里查找" value={query} onValueChange={setQuery} />
      {word && (
        <div role="status" className="text-ui-xs text-ui-text-secondary">
          {found.length === 0
            ? "没有找到，换个词试试"
            : found.length > MAX
              ? `找到 ${found.length} 条，列出最近的 ${MAX} 条`
              : `找到 ${found.length} 条`}
        </div>
      )}
      {found.length > 0 && (
        <List label="找到的消息" className="-mx-2">
          {found.slice(0, MAX).map((message) => (
            <ListItem
              key={message.id}
              title={message.who}
              description={messageText(message)}
              trailing={whenText(message.at, now)}
              onClick={() => onJump(message.id)}
            />
          ))}
        </List>
      )}
    </Popover>
  );
}
