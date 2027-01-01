import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar } from "./avatar.tsx";
import { cx, type IconComponent } from "../common/lib.ts";

/** 操作记录的外框，里面放 ActivityItem，从新到旧 */
export function ActivityList({ className, children }: { className?: string; children: ReactNode }) {
  return <ol className={cx("flex flex-col gap-4", className)}>{children}</ol>;
}

export type ActivityChange = {
  field: string;
  /** 改前和改后，没有值时不传，会写“—” */
  from?: ReactNode;
  to?: ReactNode;
};

export type ActivityItemProps = {
  /** 谁做的。自动执行的写“系统”，同时传 icon */
  name: string;
  src?: string;
  icon?: IconComponent;
  /** 接在名字后面读成一句话，例如“创建了这条内容”“修改了 2 个字段” */
  action: ReactNode;
  /** 已经排好格式的时间，例如 14:30 */
  time: string;
  /** 改了哪些字段 */
  changes?: readonly ActivityChange[];
  /** 评论的内容 */
  comment?: ReactNode;
};

const box = "rounded-ui-md bg-ui-bg-page ground-ui-page px-3 py-2 forced-colors:border";

/** 操作记录 ActivityItem：谁，对什么，做了什么。放进 ActivityList */
export function ActivityItem({
  name,
  src,
  icon,
  action,
  time,
  changes,
  comment,
}: ActivityItemProps) {
  return (
    <li className="flex gap-3">
      <Avatar name={name} src={src} icon={icon} size="sm" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-baseline gap-1">
          <p className="min-w-0 flex-1 text-ui-md break-words text-ui-text-secondary">
            <span className="mr-1 font-medium text-ui-text-primary">{name}</span>
            {action}
          </p>
          <span className="shrink-0 font-ui-number text-ui-xs text-ui-text-tertiary">{time}</span>
        </div>
        {changes && changes.length > 0 && (
          // 字段名一样宽，长的把整列撑开
          <dl
            className={cx(
              box,
              "grid grid-cols-[minmax(--spacing(12),auto)_minmax(0,1fr)] gap-x-2 gap-y-1 text-ui-sm",
            )}
          >
            {changes.map(({ field, from, to }) => (
              <div key={field} className="contents">
                <dt className="text-ui-text-secondary">{field}</dt>
                <dd className="flex min-w-0 flex-wrap items-center gap-x-2">
                  <span className="sr-only">从</span>
                  <span className="min-w-0 break-words text-ui-text-tertiary">{orDash(from)}</span>
                  <ArrowRight size={12} className="shrink-0 text-ui-text-tertiary" />
                  <span className="sr-only">改为</span>
                  <span className="min-w-0 font-medium break-words text-ui-text-primary">
                    {orDash(to)}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        )}
        {comment && <div className={cx(box, "text-ui-md text-ui-text-primary")}>{comment}</div>}
      </div>
    </li>
  );
}

const orDash = (value: ReactNode) =>
  value === null || value === undefined || value === "" ? "—" : value;
