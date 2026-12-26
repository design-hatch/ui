import { Bell, Settings } from "lucide-react";
import { useRef, useState } from "react";
import { Button, buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import { NavLink } from "@/components/ui/nav-link";
import { Popover } from "@/components/ui/popover";
import { Tabs } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import { attempt } from "./attempt";
import { MessageEntries, type MessageSource } from "./message-entries";
import { unreadCount } from "./message-tabs.ts";
import { focusTab, NO_MESSAGE, useMessageTab } from "./use-message-tab";

type Props = MessageSource & {
  /** 消息页的地址 */
  allHref: string;
  /** 右上角的“提醒方式” */
  onSettings: () => void;
};

/** 最多放几条，再多去消息页看 */
const RECENT = 4;

/** 顶部栏的铃铛，点开是最近几条消息。有未读时才有红点 */
export function MessageBell({ defaultOpen = false, ...props }: Props & { defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      align="end"
      fit
      bare
      aria-label="消息"
      trigger={
        <IconButton
          icon={Bell}
          label="消息"
          tooltip="bottom"
          dot={unreadCount(props.messages) > 0}
        />
      }
    >
      <Recent {...props} onClose={() => setOpen(false)} />
    </Popover>
  );
}

/** 点开才画，别的页面不用等它 */
function Recent({
  messages,
  now,
  onOpen,
  onReadAll,
  onDecide,
  renderLink,
  allHref,
  onSettings,
  onClose,
}: Props & { onClose: () => void }) {
  const { tab, setTab, items, found, keep } = useMessageTab(messages, [
    "all",
    "pending",
    "mention",
  ]);
  const [reading, setReading] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const readAll = async () => {
    setReading(true);
    const reason = await attempt(onReadAll);
    setReading(false);
    if (reason) toast.error(`没有标为已读：${reason}`);
    else focusTab(box.current);
  };
  return (
    <div ref={box} className="flex min-h-0 w-100 max-w-full flex-col">
      <div className="flex shrink-0 items-center pt-3 pr-3 pb-1 pl-4">
        <h2 className="min-w-0 flex-1 text-ui-lg font-semibold text-ui-text-primary">消息</h2>
        <Button
          variant="ghost"
          size="sm"
          loading={reading}
          disabled={!reading && unreadCount(messages) === 0}
          onClick={readAll}
        >
          全部已读
        </Button>
        <IconButton
          icon={Settings}
          label="提醒方式"
          size="sm"
          onClick={() => {
            onClose();
            onSettings();
          }}
        />
      </div>
      <Tabs label="消息" items={items} value={tab} onValueChange={setTab} className="pr-3 pl-4">
        <div className="relative -mr-3 -ml-4 min-h-0 flex-1 overflow-y-auto p-2">
          {found.length > 0 ? (
            <MessageEntries
              messages={found.slice(0, RECENT)}
              now={now}
              onOpen={(message) => {
                onClose();
                onOpen(message);
              }}
              onDecide={onDecide}
              onDeciding={keep}
              renderLink={renderLink}
            />
          ) : (
            <EmptyState size="sm" {...NO_MESSAGE[tab]} className="mx-auto" />
          )}
        </div>
      </Tabs>
      <div className="flex shrink-0 justify-center border-t border-ui-border-default p-2">
        <NavLink
          href={allHref}
          renderLink={renderLink}
          onClick={onClose}
          className={buttonClass({ variant: "ghost" })}
        >
          查看全部消息
        </NavLink>
      </div>
    </div>
  );
}
