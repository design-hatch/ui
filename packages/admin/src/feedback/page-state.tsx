import { isValidElement, type ReactElement, type ReactNode } from "react";
import { cx, type IconComponent, mergeClasses } from "../common/lib.ts";

const SIZES = {
  md: {
    box: "gap-4 px-4 py-10",
    mark: "size-16",
    picture: "size-30",
    icon: 28,
    text: "gap-1",
    title: "text-ui-lg",
    description: "text-ui-sm",
  },
  sm: {
    box: "gap-2 px-3 py-4",
    mark: "size-10",
    picture: "size-10",
    icon: 20,
    text: "gap-1",
    title: "text-ui-md",
    description: "text-ui-sm",
  },
  lg: {
    box: "min-h-90 w-120 justify-center gap-6",
    mark: "size-20",
    picture: "size-40",
    icon: 32,
    text: "gap-1.5",
    title: "text-ui-2xl",
    description: "text-ui-md",
  },
} as const;

/** 圆底和图标的颜色。出错用 error */
export type PageStateTone = "brand" | "error";

export type PageStateProps = {
  /** 放在表格和大块的空白处用 md，卡片和小面板里用 sm，整个页面打不开用 lg，标题是一级标题 */
  size?: keyof typeof SIZES;
  /**
   * 圆底上放的东西。传图标组件，颜色跟着 tone；传节点原样放，圆底放大，
   * 例如插画：md 占 104，lg 占 144。不传就没有圆底
   */
  icon?: IconComponent | ReactElement;
  tone?: PageStateTone;
  /** 直接说现在是什么情况 */
  title: ReactNode;
  /** 接下来怎么办。能写具体的就写具体的：缺哪项权限、找谁申请、几点恢复 */
  description?: ReactNode;
  /** 能走下去的操作，主要的在前，另一个用描边按钮。size 是 sm 时按钮也用 sm */
  actions?: ReactNode;
  /** 默认在所在的地方左右居中。要上下也居中时写 my-auto */
  className?: string;
  classNames?: { icon?: string; title?: string; description?: string; actions?: string };
};

/** 整页状态 PageState：没有内容可看时放在原来的位置，先说明现在是什么情况，再给一个操作 */
export function PageState({
  size = "md",
  icon,
  tone = "brand",
  title,
  description,
  actions,
  className,
  classNames,
}: PageStateProps) {
  const look = SIZES[size];
  const Title = size === "lg" ? "h1" : "div";
  const picture = isValidElement(icon);
  const Icon = picture ? undefined : (icon as IconComponent | undefined);
  return (
    <div
      className={mergeClasses(
        "mx-auto flex w-90 max-w-full flex-col items-center text-center",
        look.box,
        className,
      )}
    >
      {icon && (
        <span
          className={mergeClasses(
            "flex shrink-0 items-center justify-center rounded-ui-full",
            picture ? look.picture : look.mark,
            tone === "brand"
              ? "bg-ui-brand-muted text-ui-brand-text"
              : // 大块的底浅一级
                cx(
                  size === "lg" ? "bg-ui-error-subtle" : "bg-ui-error-muted",
                  "text-ui-error-text",
                ),
            classNames?.icon,
          )}
        >
          {Icon ? <Icon size={look.icon} /> : (icon as ReactElement)}
        </span>
      )}
      <div className={cx("flex flex-col", look.text)}>
        <Title
          className={mergeClasses(
            "font-ui-semibold text-ui-text-primary",
            look.title,
            classNames?.title,
          )}
        >
          {title}
        </Title>
        {description && (
          <div
            className={mergeClasses(
              "text-ui-text-secondary",
              look.description,
              classNames?.description,
            )}
          >
            {description}
          </div>
        )}
      </div>
      {actions && (
        <div className={mergeClasses("flex flex-wrap justify-center gap-2", classNames?.actions)}>
          {actions}
        </div>
      )}
    </div>
  );
}
