import { Inbox, Lock, RefreshCw, SearchX } from "lucide-react";
import { PageState, type PageStateProps } from "@ui/admin/page-state";

/** 哪一样都可以换掉，例如只换 title */
type Props = Partial<PageStateProps>;

/** 还没有东西。操作用主要按钮，例如“新建” */
export const NoContent = ({
  icon = Inbox,
  title = "还没有内容",
  description = "新建后会显示在这里。",
  ...rest
}: Props) => <PageState {...rest} icon={icon} title={title} description={description} />;

/** 有东西，但筛选、搜索以后没有了。操作用描边按钮“清空筛选”，不给“新建” */
export const NoResult = ({
  icon = SearchX,
  title = "没有符合条件的内容",
  description = "减少筛选条件，或换个关键词。",
  ...rest
}: Props) => <PageState {...rest} icon={icon} title={title} description={description} />;

/** 没加载出来。操作用描边按钮“重试” */
export const LoadFailed = ({
  icon = RefreshCw,
  title = "内容没有加载出来",
  description = "检查网络后重试，仍然不行请联系管理员。",
  ...rest
}: Props) => (
  <PageState tone="error" {...rest} icon={icon} title={title} description={description} />
);

/** 这一块没有权限看 */
export const NoPermission = ({
  icon = Lock,
  title = "你没有查看权限",
  description = "向管理员申请后就能看到。",
  ...rest
}: Props) => <PageState {...rest} icon={icon} title={title} description={description} />;
