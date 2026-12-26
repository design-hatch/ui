import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { cx } from "@/components/ui/lib";

type Common = {
  title: string;
  /** 右边的操作：主要按钮最多一个，放最右；次要的超过两个时收进“更多” */
  actions?: ReactNode;
};

export type PageHeaderProps = Common &
  (
    | {
        /** 列表这类通到边的页面：高 48 的标题带，下面一条线 */
        type: "list";
        /** 接在标题右边，放保存的视图 */
        views?: ReactNode;
      }
    | { /** 留白的页面，标题下面写一句这个页面能做什么 */ type?: "page"; description?: ReactNode }
    | {
        type: "detail";
        onBack?: () => void;
        /** 名称后面的状态，用标签 */
        status?: ReactNode;
        /** 名称下面的一行，例如编号和创建信息，每段包一个 span */
        meta?: ReactNode;
      }
    | {
        type: "form";
        onBack?: () => void;
        /** 标题后面的小字，例如“14:32 已自动保存” */
        saved?: string;
      }
  );

/** 页头 PageHeader：页面标题和页面级的操作 */
export function PageHeader(props: PageHeaderProps) {
  const { title, actions } = props;
  const end = actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>;
  if (props.type === "list")
    return (
      <div className="flex h-12 shrink-0 items-center gap-4 border-b border-ui-border-default px-6">
        <h1 className="shrink-0 text-ui-2xl font-semibold text-ui-text-primary">{title}</h1>
        <div className="flex min-w-0 flex-1 items-center">{props.views}</div>
        {end}
      </div>
    );

  const compact = props.type === "detail" || props.type === "form";
  const heading = (
    // 详情和表单的标题和返回按钮排在一行，行高跟按钮一样是 32
    <h1
      className={cx(
        "font-semibold text-ui-text-primary",
        compact ? "text-ui-3xl/8" : "text-ui-3xl",
      )}
    >
      {title}
    </h1>
  );
  const note = "text-ui-sm text-ui-text-secondary";
  const back = "onBack" in props && props.onBack;
  return (
    <div
      className={cx(
        "flex",
        props.type === "detail" ? "items-start" : "items-center",
        compact ? "gap-3" : "gap-4",
      )}
    >
      {back && <IconButton icon={ArrowLeft} label="返回" onClick={back} />}
      {props.type === "detail" ? (
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-3">
            {heading}
            {props.status}
          </div>
          {props.meta && <div className={cx("flex flex-wrap gap-x-4", note)}>{props.meta}</div>}
        </div>
      ) : props.type === "form" ? (
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {heading}
          {props.saved && <span className={note}>{props.saved}</span>}
        </div>
      ) : (
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          {heading}
          {props.description && <p className={note}>{props.description}</p>}
        </div>
      )}
      {end}
    </div>
  );
}
