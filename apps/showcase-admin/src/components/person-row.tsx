import type { Target } from "@ui/admin/action-target";
import { Avatar } from "@ui/admin/avatar";
import { cx } from "@ui/admin/lib";
import { ListRow } from "@ui/admin/list-item";
import { UnreadDot } from "./unread-dot";

type Props = Target & {
  /** 谁的，左边放他的头像 */
  name: string;
  title: string;
  /** 一行，放最关键的信息 */
  description: string;
  /** 已经排好格式的时间，例如 14:30 */
  time: string;
  selected?: boolean;
  /** 标题加粗，后面有圆点 */
  unread?: boolean;
};

/** 头像、标题、时间、一行说明的一行，放进 ListGroup。待审批、最近访问用 */
export function PersonRow({
  name,
  title,
  description,
  time,
  selected,
  unread = false,
  ...target
}: Props) {
  return (
    <ListRow {...target} selected={selected} leading={<Avatar name={name} />}>
      <span className="flex items-center gap-2">
        <span
          className={cx("min-w-0 flex-1 truncate", unread ? "font-ui-semibold" : "font-ui-medium")}
        >
          {title}
        </span>
        <span className="shrink-0 font-ui-number text-ui-xs text-ui-text-tertiary">{time}</span>
      </span>
      <span className="flex items-center gap-2">
        <span className="min-w-0 flex-1 truncate text-ui-sm text-ui-text-secondary">
          {description}
        </span>
        {unread && (
          <>
            <UnreadDot />
            <span className="sr-only">未读</span>
          </>
        )}
      </span>
    </ListRow>
  );
}
