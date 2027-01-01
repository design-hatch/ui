"use client";

import { ArrowLeft } from "lucide-react";
import { createContext, type ReactNode, use } from "react";
import { IconButton } from "../basic/icon-button.tsx";
import { cx } from "../common/lib.ts";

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

/**
 * 手机上标题写在顶部栏里，由外框把那句话传进来。页头里同样的标题不再写一遍，只留给读屏，
 * 返回按钮也让给顶部栏的
 */
export const TitleInBar = createContext<string | undefined>(undefined);

/** 页头 PageHeader：页面标题和页面级的操作 */
export function PageHeader(props: PageHeaderProps) {
  const { title, actions } = props;
  const inBar = use(TitleInBar) === title;
  const hidden = <h1 className="sr-only">{title}</h1>;
  const end = actions && (
    <div className="flex shrink-0 items-center gap-2 max-md:shrink max-md:flex-wrap">{actions}</div>
  );
  if (props.type === "list")
    return inBar && !props.views && !end ? (
      hidden
    ) : (
      <div className="flex h-ui-bar shrink-0 items-center gap-4 border-b border-ui-border-default px-6 max-md:h-auto max-md:min-h-ui-bar max-md:flex-wrap max-md:px-4 max-md:py-2">
        <h1
          className={inBar ? "sr-only" : "shrink-0 text-ui-2xl font-semibold text-ui-text-primary"}
        >
          {title}
        </h1>
        <div className="flex min-w-0 flex-1 items-center">{props.views}</div>
        {end}
      </div>
    );

  if (props.type === "form" && inBar && !props.saved && !end) return hidden;

  const compact = props.type === "detail" || props.type === "form";
  const heading = (
    // 详情和表单的标题和返回按钮排在一行，行高跟按钮一样是 32
    <h1
      className={
        inBar
          ? "sr-only"
          : cx(
              "font-semibold text-ui-text-primary",
              compact ? "text-ui-3xl/8" : "text-ui-3xl",
              props.type === "detail" && "max-md:text-ui-2xl",
            )
      }
    >
      {title}
    </h1>
  );
  const note = "text-ui-sm text-ui-text-secondary";
  const back = "onBack" in props && !inBar && props.onBack;
  return (
    <div
      className={cx(
        // 窄屏上放不下时，操作换到下一行
        "flex max-xl:flex-wrap",
        props.type === "detail" ? "items-start" : "items-center",
        compact ? "gap-3" : "gap-4",
      )}
    >
      {back && <IconButton icon={ArrowLeft} label="返回" onClick={back} />}
      {props.type === "detail" ? (
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-3 max-md:gap-2">
            {heading}
            {props.status}
          </div>
          {props.meta && (
            <div
              className={cx(
                "flex flex-wrap gap-x-4",
                // 手机上挨近一些，中间加一点
                "max-md:gap-x-1.5 max-md:[&>*+*]:before:mr-1.5 max-md:[&>*+*]:before:content-['·']",
                note,
              )}
            >
              {props.meta}
            </div>
          )}
        </div>
      ) : props.type === "form" ? (
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {heading}
          {props.saved && <span className={note}>{props.saved}</span>}
        </div>
      ) : (
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 max-xl:basis-40">
          {heading}
          {props.description && <p className={note}>{props.description}</p>}
        </div>
      )}
      {end}
    </div>
  );
}
