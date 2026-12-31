import { View } from "react-native";
import { Button, type ButtonStatus } from "../basic/button";
import {
  ClockAlertIcon,
  CloudAlertIcon,
  HourglassIcon,
  InboxIcon,
  LockIcon,
  WifiOffIcon,
} from "../common/icons";
import { cx, type IconComponent, useColor } from "../common/lib";
import { StatusIcon } from "./status-icon";
import { Text } from "../common/text";

export type PageStateType =
  "empty" | "offline" | "error" | "timeout" | "forbidden" | "success" | "failed" | "processing";

const LOOKS: Record<PageStateType, { box: string; color: string; icon?: IconComponent }> = {
  empty: { box: "bg-soft-brand-muted", color: "brand-text", icon: InboxIcon },
  offline: { box: "bg-soft-bg-sunken", color: "text-secondary", icon: WifiOffIcon },
  error: { box: "bg-soft-bg-sunken", color: "text-secondary", icon: CloudAlertIcon },
  timeout: { box: "bg-soft-bg-sunken", color: "text-secondary", icon: ClockAlertIcon },
  forbidden: { box: "bg-soft-bg-sunken", color: "text-secondary", icon: LockIcon },
  success: { box: "bg-soft-success-muted", color: "success-text" },
  failed: { box: "bg-soft-error-muted", color: "error-text" },
  processing: { box: "bg-soft-brand-muted", color: "brand-text", icon: HourglassIcon },
};

export type PageStateProps = {
  type: PageStateType;
  title: string;
  message?: string;
  /** 换成和内容有关的图标；成功和失败固定用状态图标 */
  icon?: IconComponent;
  /** 进度和结果直接写在按钮上，例如“正在申请”“已申请”，和 Button 的 status 一样 */
  primary?: { label: string; onPress?: () => void; status?: ButtonStatus };
  secondary?: { label: string; onPress: () => void };
  className?: string;
};

/** 整页状态 PageState：放在内容区中间偏上。列表里只有一部分加载失败时不用它 */
export function PageState({
  type,
  title,
  message,
  icon,
  primary,
  secondary,
  className,
}: PageStateProps) {
  const look = LOOKS[type];
  const color = useColor(look.color);
  const Icon = icon ?? look.icon;
  return (
    <View className={cx("items-center gap-6 px-4 py-6", className)}>
      <View className={cx("h-24 w-24 items-center justify-center rounded-soft-full", look.box)}>
        {type === "success" || type === "failed" ? (
          <StatusIcon tone={type === "success" ? "success" : "error"} size={56} />
        ) : (
          Icon && <Icon size={40} color={color} />
        )}
      </View>
      <View className="w-full gap-2 px-4" accessibilityLiveRegion="polite">
        <Text
          accessibilityRole="header"
          className="text-center text-soft-xl font-soft-semibold text-soft-text-primary"
        >
          {title}
        </Text>
        {message && (
          <Text className="text-center text-soft-md text-soft-text-secondary">{message}</Text>
        )}
      </View>
      {(primary || secondary) && (
        <View className="min-w-[200px] gap-2">
          {primary && <Button {...primary} />}
          {secondary && (
            <Button label={secondary.label} onPress={secondary.onPress} variant="ghost" />
          )}
        </View>
      )}
    </View>
  );
}
