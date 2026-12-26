import type { ComponentType } from "react";
import { Pressable, View } from "react-native";
import { cx, spokenState, useColor } from "@/components/ui/lib";
import { PressLayer } from "@/components/ui/press-layer";
import { Spinner } from "@/components/ui/spinner";
import { Text } from "@/components/ui/text";

/**
 * 平台的标志。微信用 social-logo.tsx 的 WechatLogo，其他平台由项目按官方文件自己做。
 * size 是宽度，高度按标志的比例；颜色、造型和留白都不改，深色下也一样
 */
export type LogoComponent = ComponentType<{ size?: number }>;

export type SocialLoginButtonProps = {
  logo: LogoComponent;
  /** 做什么，写平台规定的说法。只有标志时读屏会念它 */
  label: string;
  /** label 带文字，高 56；icon 只有标志，宽高 48 */
  type?: "label" | "icon";
  /** 正在跳到对方的应用，或者在等结果。这时不能再点，文字不变 */
  loading?: boolean;
  onPress?: () => void;
  /** 只用来排布，例如 flex-1 */
  className?: string;
  testID?: string;
};

/**
 * 第三方登录按钮 SocialLoginButton：用别的平台的账号登录。这里只有外壳，标志从 logo 传进来。
 * Apple 登录不用它：要用系统提供的登录按钮，圆角设成胶囊形，高 56。
 * 没有禁用：还没勾选协议时也能点，点了先提示勾选。手机上没装对方的应用时，不显示这个按钮
 */
export function SocialLoginButton({
  logo: Logo,
  label,
  type = "label",
  loading = false,
  onPress,
  className,
  testID,
}: SocialLoginButtonProps) {
  const spinnerColor = useColor("text-secondary");
  const iconOnly = type === "icon";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      {...spokenState({ disabled: loading, busy: loading })}
      disabled={loading}
      onPress={onPress}
      testID={testID}
      className={cx(iconOnly && "h-12 w-12", className)}
    >
      {({ pressed }) => (
        <View
          className={cx(
            "flex-row items-center justify-center gap-3 rounded-ui-full bg-ui-bg-raised shadow-ui-sm",
            iconOnly ? "flex-1" : "min-h-14 px-6",
          )}
        >
          <PressLayer pressed={pressed} className="rounded-ui-full" />
          {/* 转圈比标志窄，占一样宽，换过去时文字不会挪 */}
          <View className={cx("items-center", !iconOnly && "w-6")}>
            {loading ? (
              <Spinner size={20} color={spinnerColor} />
            ) : (
              <Logo size={iconOnly ? 26 : 24} />
            )}
          </View>
          {!iconOnly && (
            <Text className="shrink py-1 text-center text-ui-lg font-semibold text-ui-text-primary">
              {label}
            </Text>
          )}
        </View>
      )}
    </Pressable>
  );
}
