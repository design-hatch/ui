import { AlignLeft, CalendarDays, Clock3, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { IconComponent } from "@/components/ui/lib";
import { Popover } from "@/components/ui/popover";
import { useOpened } from "./form-dialog";
import type { ScheduleCalendar, ScheduleItem } from "./schedule-item";
import { dayName, isAllDay, lastDay, timeText, weekdayName } from "./schedule-time.ts";

/** 点开的是哪一件，气泡贴着谁 */
export type OpenedEvent = { item: ScheduleItem; anchor: HTMLElement | null };

const whenOf = (item: ScheduleItem) => {
  const day = item.start.slice(0, 10);
  if (lastDay(item) !== day) return timeText(item);
  return `${dayName(day)} ${weekdayName(day)} ${isAllDay(item) ? "全天" : timeText(item)}`;
};

/** 日程的详情，一张小的气泡卡片，编辑和删除从这里走 */
export function ScheduleCard({
  opened,
  calendars,
  onClose,
  onEdit,
  onDelete,
}: {
  /** 没有时是关着的 */
  opened: OpenedEvent | undefined;
  calendars: readonly ScheduleCalendar[];
  onClose: () => void;
  onEdit: (item: ScheduleItem) => void;
  onDelete: (item: ScheduleItem) => void;
}) {
  const shown = useOpened(opened, () => {});
  const item = shown?.item;
  const rows: readonly { icon: IconComponent; name: string; text: string | undefined }[] = item
    ? [
        { icon: Clock3, name: "时间", text: whenOf(item) },
        { icon: MapPin, name: "地点", text: item.location },
        {
          icon: CalendarDays,
          name: "日历",
          text: calendars.find(({ id }) => id === item.calendar)?.name,
        },
        { icon: AlignLeft, name: "备注", text: item.note },
      ]
    : [];
  return (
    <Popover
      anchor={shown?.anchor}
      open={opened !== undefined}
      onOpenChange={(open) => !open && onClose()}
      side="right"
      align="start"
      title={item?.title ?? ""}
    >
      <ul className="flex flex-col gap-2">
        {rows.map(
          ({ icon: Icon, name, text }) =>
            text && (
              <li key={name} className="flex gap-2 text-ui-sm text-ui-text-primary">
                <Icon size={14} className="mt-[3px] shrink-0 text-ui-text-secondary" />
                <span className="sr-only">{name}</span>
                <span className="min-w-0 break-words">{text}</span>
              </li>
            ),
        )}
      </ul>
      <div className="flex justify-end gap-2 pt-2">
        {/* 打开时焦点在第一个上，所以编辑写在前面 */}
        <Button variant="outline" size="sm" onClick={() => item && onEdit(item)}>
          编辑
        </Button>
        <Button variant="danger" size="sm" onClick={() => item && onDelete(item)}>
          删除
        </Button>
      </div>
    </Popover>
  );
}
