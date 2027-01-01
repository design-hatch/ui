import { Bell, Settings } from "lucide-react";
import { useRef, useState } from "react";
import { Badge } from "@ui/admin/badge";
import { Button } from "@ui/admin/button";
import { IconButton } from "@ui/admin/icon-button";
import { PageState } from "@ui/admin/page-state";
import { Popover } from "@ui/admin/popover";
import { Tabs } from "@ui/admin/tabs";
import { toast } from "@ui/admin/toast";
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
export function MessageBell({
  defaultOpen = false,
  allHref,
  onSettings,
  ...source
}: Props & { defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const box = useRef<HTMLDivElement>(null);
  const close = () => setOpen(false);
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      align="end"
      aria-label="消息"
      trigger={
        <IconButton
          icon={Bell}
          label="消息"
          tooltip="bottom"
          badge={unreadCount(source.messages) > 0 && <Badge />}
        />
      }
      header={
        <>
          <h2 className="min-w-0 flex-1 text-ui-lg font-ui-semibold text-ui-text-primary">消息</h2>
          <ReadAll
            disabled={unreadCount(source.messages) === 0}
            onReadAll={source.onReadAll}
            onDone={() => focusTab(box.current)}
          />
          <IconButton
            icon={Settings}
            label="提醒方式"
            size="sm"
            onClick={() => {
              close();
              onSettings();
            }}
          />
        </>
      }
      footer={
        <Button href={allHref} variant="ghost" onClick={close}>
          查看全部消息
        </Button>
      }
      classNames={{
        panel: "w-100",
        header: "flex items-center pr-3 pb-1",
        content: "p-0",
        footer: "flex justify-center p-2",
      }}
    >
      <div ref={box} className="flex min-h-0 flex-1 flex-col">
        <Recent {...source} onClose={close} />
      </div>
    </Popover>
  );
}

function ReadAll({
  disabled,
  onReadAll,
  onDone,
}: Pick<Props, "onReadAll"> & { disabled: boolean; onDone: () => void }) {
  const [reading, setReading] = useState(false);
  const readAll = async () => {
    setReading(true);
    const reason = await attempt(onReadAll);
    setReading(false);
    if (reason) toast.error(`没有标为已读：${reason}`);
    else onDone();
  };
  return (
    <Button
      variant="ghost"
      size="sm"
      loading={reading}
      disabled={!reading && disabled}
      onClick={readAll}
    >
      全部已读
    </Button>
  );
}

/** 点开才画，别的页面不用等它 */
function Recent({
  messages,
  now,
  onOpen,
  onDecide,
  onClose,
}: MessageSource & { onClose: () => void }) {
  const { tab, setTab, items, found, keep } = useMessageTab(messages, [
    "all",
    "pending",
    "mention",
  ]);
  return (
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
          />
        ) : (
          <PageState size="sm" {...NO_MESSAGE[tab]} />
        )}
      </div>
    </Tabs>
  );
}
