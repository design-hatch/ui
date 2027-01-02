import type { ReactNode } from "react";
import type { Target } from "@ui/admin/action-target";
import { Avatar } from "@ui/admin/avatar";
import { cx, type IconComponent } from "@ui/admin/lib";
import { ListRow } from "@ui/admin/list-item";
import { UnreadDot } from "./unread-dot";

type Props = Target & {
  /** 说清是谁做了什么，例如“张三在‘季度经营报表’中提到你” */
  title: string;
  description: string;
  /** 已经排好格式的时间，例如“10 分钟前” */
  time: string;
  /** 谁发的 */
  name: string;
  /** 系统消息用图标代替头像 */
  icon?: IconComponent;
  unread?: boolean;
  /** 要处理的直接给 sm 按钮，例如“同意”“拒绝”。处理完就不传，焦点会回到这条消息上 */
  actions?: ReactNode;
};

/** 一条消息，放进 ListGroup，从新到旧。铃铛里和消息页都用它。文字不省略，全部换行写出来 */
export const MessageRow = ({
  title,
  description,
  time,
  name,
  icon,
  unread = false,
  actions,
  ...target
}: Props) => (
  <ListRow
    {...target}
    leading={<Avatar name={name} icon={icon} />}
    footer={actions}
    trailing={unread && <UnreadDot className="self-start" />}
    className="rounded-none px-4"
    classNames={{ content: "gap-1" }}
  >
    <span className={cx("break-words", unread && "font-ui-medium")}>
      {unread && <span className="sr-only">未读，</span>}
      {title}
    </span>
    <span className="text-ui-sm break-words text-ui-text-secondary">{description}</span>
    <span className="font-ui-number text-ui-xs text-ui-text-secondary">{time}</span>
  </ListRow>
);
