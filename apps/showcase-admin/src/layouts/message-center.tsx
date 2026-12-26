import { CheckCheck } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { useFocusKeep } from "@/components/ui/focus-return";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import { attempt, type Request } from "./attempt";
import { MessageEntries, type MessageSource } from "./message-entries";
import { type MessageTab, unreadCount } from "./message-tabs.ts";
import { PageBody } from "./page-body";
import { SettingRow } from "./setting-row";
import { focusTab, NO_MESSAGE, useMessageTab } from "./use-message-tab";
import { usePending } from "./use-pending";
import { useSwitches } from "./use-switches";

export type Reminder = { key: string; label: string; description: string; on: boolean };

const TABS: readonly MessageTab[] = ["all", "pending", "mention", "system"];
/** 一次多看几条 */
const STEP = 6;

/** 消息页：左边是全部消息，右边管哪些事要提醒 */
export function MessageCenter({
  messages,
  now,
  onOpen,
  onReadAll,
  onDecide,
  onLoadMore,
  reminders,
  onRemind,
  renderLink,
}: MessageSource & {
  /** 往前再取几条，没成功时返回原因 */
  onLoadMore: Request;
  reminders: readonly Reminder[];
  /** 打开或关掉一种提醒，马上生效。没成功时返回原因 */
  onRemind: Request<[key: string, on: boolean]>;
}) {
  const { tab, setTab, items, found, keep } = useMessageTab(messages, TABS);
  /** 每一类各看到第几条 */
  const [limits, setLimits] = useState<Partial<Record<MessageTab, number>>>({});
  const limit = limits[tab] ?? STEP;
  const loading = usePending();
  const [reading, setReading] = useState(false);
  const switches = useSwitches(
    Object.fromEntries(reminders.map(({ key, on }) => [key, on])),
    onRemind,
  );
  const unread = unreadCount(messages);
  const page = useRef<HTMLDivElement>(null);

  const readAll = async () => {
    setReading(true);
    const reason = await attempt(onReadAll);
    setReading(false);
    if (reason) toast.error(`没有标为已读：${reason}`);
    else {
      focusTab(page.current);
      toast.success("已全部标为已读");
    }
  };

  const list = useRef<HTMLDivElement>(null);
  /** 新露出来的第一条。“加载更多”没有了，焦点就放到它上面，接着往下看 */
  const fresh = useRef(0);
  const focus = useFocusKeep(list, () =>
    list.current?.querySelectorAll("li")[fresh.current]?.querySelector<HTMLElement>("a, button"),
  );
  const loadMore = async () => {
    const reason = await loading.run(tab, onLoadMore);
    if (reason) return toast.error(`没有加载出来：${reason}`);
    if (reason === "") return;
    fresh.current = limit;
    setLimits((before) => ({ ...before, [tab]: limit + STEP }));
  };

  return (
    <PageBody ref={page}>
      <div className="flex flex-col gap-4">
        <PageHeader
          title="消息中心"
          description={
            unread > 0 ? `${unread} 条未读，保留最近 90 天。` : "没有未读，保留最近 90 天。"
          }
          actions={
            <Button
              variant="outline"
              icon={CheckCheck}
              loading={reading}
              disabled={!reading && unread === 0}
              onClick={readAll}
            >
              全部标为已读
            </Button>
          }
        />
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,762fr)_minmax(20rem,374fr)]">
          <Card>
            <Tabs label="消息" items={items} value={tab} onValueChange={setTab}>
              <div ref={list} {...focus} className="flex flex-col gap-4 pt-4">
                {found.length > 0 ? (
                  <MessageEntries
                    messages={found.slice(0, limit)}
                    now={now}
                    onOpen={onOpen}
                    onDecide={onDecide}
                    onDeciding={keep}
                    renderLink={renderLink}
                    className="gap-1"
                  />
                ) : (
                  <EmptyState size="sm" {...NO_MESSAGE[tab]} className="self-center" />
                )}
                {found.length > limit && (
                  <Button
                    variant="ghost"
                    loading={loading.has(tab)}
                    onClick={loadMore}
                    className="self-center"
                  >
                    加载更多
                  </Button>
                )}
              </div>
            </Tabs>
          </Card>
          <Card title="提醒方式">
            <div className="flex flex-col gap-5">
              {reminders.map(({ key, label, description }) => (
                <SettingRow
                  key={key}
                  label={label}
                  description={description}
                  checked={switches.shown[key] ?? false}
                  onCheckedChange={(on) => void switches.change(key, label, on)}
                />
              ))}
            </div>
          </Card>
        </div>
      </div>
    </PageBody>
  );
}
