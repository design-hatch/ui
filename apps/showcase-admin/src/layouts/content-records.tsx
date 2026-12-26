import { type ActivityChange, ActivityItem, ActivityList } from "@/components/ui/activity-item";
import { shortTime } from "./content-filter";

/** 一条操作记录：谁，做了什么 */
export type ContentRecord = {
  id: string;
  name: string;
  /** 接在名字后面读成一句话，例如“修改了 2 个字段” */
  action: string;
  /** 2026-12-23 14:30 这样的写法 */
  time: string;
  /** 改了哪些字段 */
  changes?: readonly ActivityChange[];
  /** 评论的内容 */
  comment?: string;
};

/** 操作记录，从新到旧。抽屉和详情页用的是同一份 */
export const ContentRecords = ({
  records,
  now,
  className,
}: {
  records: readonly ContentRecord[];
  now: string;
  className?: string;
}) => (
  <ActivityList className={className}>
    {records.map(({ id, time, ...record }) => (
      <ActivityItem key={id} time={shortTime(time, now)} {...record} />
    ))}
  </ActivityList>
);
