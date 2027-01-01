import { isValidElement, type ReactNode } from "react";
import { Badge, type BadgeProps } from "../display/badge";

/**
 * 角标的位置里有没有要画的。Badge 的数字是 0 时自己不画，外面垫的那一圈底色也不能留着，
 * 所以 badge={<Badge count={n} />} 可以一直写着。应用自己包过一层的认不出来：没有要画的就别传
 */
export function hasBadge(badge: ReactNode): boolean {
  if (badge === undefined || badge === null || badge === false) return false;
  if (!isValidElement<BadgeProps>(badge) || badge.type !== Badge) return true;
  const { count } = badge.props;
  return count === undefined || count > 0;
}
