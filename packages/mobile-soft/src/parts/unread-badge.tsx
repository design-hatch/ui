import { Badge } from "../display/badge";

/** 未读：数字显示条数，true 只显示圆点 */
export type Unread = number | boolean;

/** 图标右上角的未读标记，没有未读时不显示 */
export function UnreadBadge({ unread, className }: { unread?: Unread; className?: string }) {
  if (!unread) return null;
  return <Badge count={unread === true ? undefined : unread} className={className} />;
}
