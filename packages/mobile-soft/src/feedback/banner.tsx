import { usePressable } from "@ui/base-native/pressable";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { Collapse } from "../common/collapse";
import { CloseIcon } from "../common/icons";
import { cx, useColor } from "../common/lib";
import { StatusIcon, type StatusTone } from "./status-icon";
import { Text } from "../common/text";

const LOOKS: Record<StatusTone, string> = {
  info: "bg-soft-info-muted",
  success: "bg-soft-success-muted",
  warning: "bg-soft-warning-muted",
  error: "bg-soft-error-muted",
};

export type BannerProps = {
  /** 传文字用默认的字样，传节点原样放 */
  title: ReactNode;
  /** 横幅的状态，决定底色和图标。默认 info */
  tone?: StatusTone;
  /** 标题下面的说明。传文字用默认的字样，传节点原样放 */
  message?: ReactNode;
  /**
   * 说明下面的操作，从左往右排，间隔 16。放 TextButton，tone 和横幅的一致、weight 用 semibold，
   * 文字写具体动作
   */
  actions?: ReactNode;
  /** 点关闭时调用，由使用方把 visible 改成 false。不传就没有关闭按钮，一直显示到问题解决 */
  onClose?: () => void;
  /** 是不是显示，默认显示。改成 false 就往上收起 */
  visible?: boolean;
  /** 只用来排布，例如 mx-4 */
  className?: string;
};

/** 横幅 Banner：放在页面顶部或相关内容上方，一直显示到问题解决或用户关闭 */
export function Banner({
  title,
  tone = "info",
  message,
  actions,
  onClose,
  visible = true,
  className,
}: BannerProps) {
  const closeColor = useColor("text-secondary");
  const hasMessage = message !== undefined && message !== null && message !== false;
  const hasActions = actions !== undefined && actions !== null && actions !== false;
  const detailed = hasMessage || hasActions;

  const close = usePressable({ onPress: onClose });

  return (
    <Collapse visible={visible}>
      <View className={cx("flex-row gap-2 rounded-soft-2xl p-4", LOOKS[tone], className)}>
        <View className="h-[21px] justify-center">
          <StatusIcon tone={tone} size={20} />
        </View>
        <View className="flex-1 gap-1">
          {typeof title === "string" ? (
            <Text
              className={cx(
                "text-soft-md text-soft-text-primary",
                detailed && "font-soft-semibold",
              )}
            >
              {title}
            </Text>
          ) : (
            title
          )}
          {typeof message === "string" ? (
            <Text className="text-soft-md text-soft-text-secondary">{message}</Text>
          ) : (
            message
          )}
          {hasActions && <View className="flex-row flex-wrap gap-4 self-start">{actions}</View>}
        </View>
        {onClose && (
          <Pressable
            {...close.props}
            // 24 宽、21 高，点按区域扩大到 48
            hitSlop={{ top: 14, bottom: 14, left: 12, right: 12 }}
            className="h-[21px] w-6 items-center justify-center"
          >
            {({ pressed }) => (
              <View className={cx("transition-opacity duration-100", pressed ? "opacity-60" : "")}>
                <CloseIcon size={20} color={closeColor} />
              </View>
            )}
          </Pressable>
        )}
      </View>
    </Collapse>
  );
}
