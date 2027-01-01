import { isValidElement, type ReactElement, type ReactNode } from "react";
import { View } from "react-native";
import { cx, type IconComponent, useColor } from "../common/lib";
import { Text } from "../common/text";

/**
 * 整页状态的圆底和图标是什么颜色
 *
 * - `brand`：品牌浅色，默认，例如还没有内容
 * - `neutral`：灰色，例如没有权限、已经下架
 * - `success`：成功的浅绿底
 * - `error`：出错的浅红底
 */
export type PageStateTone = "brand" | "neutral" | "success" | "error";

const LOOKS: Record<
  PageStateTone,
  {
    /** 圆底的底色 */
    box: string;
    /** 图标颜色的变量名 */
    color: string;
  }
> = {
  brand: { box: "bg-soft-brand-muted", color: "brand-text" },
  neutral: { box: "bg-soft-bg-sunken", color: "text-secondary" },
  success: { box: "bg-soft-success-muted", color: "success-text" },
  error: { box: "bg-soft-error-muted", color: "error-text" },
};

export type PageStateProps = {
  /**
   * 圆底上放的东西。传图标组件按 40 画，颜色跟着 tone；传节点原样放，
   * 例如 <StatusIcon tone="success" size={56} />。不传就没有圆底
   */
  icon?: IconComponent | ReactElement;
  /** 圆底和图标的颜色，默认 brand */
  tone?: PageStateTone;
  /** 传文字用默认的字样，传节点原样放 */
  title: ReactNode;
  /** 标题下面的说明。传文字用默认的字样，传节点原样放 */
  message?: ReactNode;
  /**
   * 下面的操作，从上往下排，放 Button：主要的在前，次要的用 ghost。
   * 进度和结果直接写在按钮上：加载用 Button 的 loading，结果换它的 variant、icon 和 label
   */
  actions?: ReactNode;
  /** 只用来排布，例如 flex-1 */
  className?: string;
};

/**
 * 整页状态 PageState：一个图标、一句话、一两个操作，放在内容区中间偏上，用来说明这一页现在没有内容可看：
 * 空的、加载不出来、没有权限、做完了。列表里只有一部分加载失败时不用它
 */
export function PageState({
  icon,
  tone = "brand",
  title,
  message,
  actions,
  className,
}: PageStateProps) {
  const look = LOOKS[tone];
  const color = useColor(look.color);
  const hasActions = actions !== undefined && actions !== null && actions !== false;
  return (
    <View className={cx("items-center gap-6 px-4 py-6", className)}>
      {icon !== undefined && (
        <View className={cx("h-24 w-24 items-center justify-center rounded-soft-full", look.box)}>
          <Mark icon={icon} color={color} />
        </View>
      )}
      <View className="w-full gap-2 px-4">
        {typeof title === "string" ? (
          <Text className="text-center text-soft-xl font-soft-semibold text-soft-text-primary">
            {title}
          </Text>
        ) : (
          title
        )}
        {typeof message === "string"
          ? message !== "" && (
              <Text className="text-center text-soft-md text-soft-text-secondary">{message}</Text>
            )
          : message}
      </View>
      {hasActions && <View className="min-w-[200px] gap-2">{actions}</View>}
    </View>
  );
}

type MarkProps = {
  /** 圆底上放的东西，和 PageState 的 icon 一样 */
  icon: IconComponent | ReactElement;
  /** 图标颜色的变量名 */
  color: string;
};

function Mark({ icon, color }: MarkProps) {
  if (isValidElement(icon)) return icon;
  const Icon = icon;
  return <Icon size={40} color={color} />;
}
