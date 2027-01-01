import { useState } from "react";
import { Pressable, View } from "react-native";
import { ExternalLinkIcon } from "../common/icons";
import { cx, useColor } from "../common/lib";
import { PressLayer } from "../common/press-layer";
import { Text } from "../common/text";
import { useDisabled } from "../common/environment";

type LinkBase = {
  /** 写清楚去哪里，例如“查看详情” */
  label: string;
  /** 点按时调用，由使用方打开页面或网址 */
  onPress?: () => void;
  /** 禁用：变灰，不能点。所在的容器禁用时跟着禁用，不用再传。默认不禁用 */
  disabled?: boolean;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/** 单独放的一行链接 */
type BlockLinkProps = LinkBase & {
  /** 单独放的链接，不传就是它 */
  inline?: false;
  /**
   * 字号，和旁边的文字一致，默认 lg
   *
   * - `lg`：16 号字
   * - `md`：14 号字
   */
  size?: "lg" | "md";
  /** 会离开应用时打开，文字后面多一个图标 */
  external?: boolean;
  /** 只用来排布，例如 self-start */
  className?: string;
};

/** 写在一段文字里的链接 */
type InlineLinkProps = LinkBase & {
  /** 写在一段会换行的文字里：放进 Text，字号跟随那段文字 */
  inline: true;
  /** 写在文字里时不能传，字号跟随那段文字 */
  size?: never;
  /** 写在文字里时不能传，后面不加图标 */
  external?: never;
  /** 写在文字里时不能传，它跟着文字排 */
  className?: never;
};

export type LinkProps = BlockLinkProps | InlineLinkProps;

/** 链接 Link：文字里的跳转，带下划线，不只靠颜色区分 */
export function Link(props: LinkProps) {
  return props.inline ? <InlineLink {...props} /> : <BlockLink {...props} />;
}

function BlockLink({
  label,
  onPress,
  disabled: wantsDisabled,
  size = "lg",
  external = false,
  className,
  testID,
}: BlockLinkProps) {
  const disabled = useDisabled(wantsDisabled);
  const iconColor = useColor(disabled ? "text-disabled" : "brand-text");
  return (
    <Pressable
      disabled={disabled}
      // 只有一行字高，点按区域扩大到 48
      hitSlop={{ top: 14, bottom: 14, left: 8, right: 8 }}
      onPress={onPress}
      testID={testID}
      className={className}
    >
      {({ pressed }) => (
        <View
          className={cx(
            "flex-row items-center gap-1 rounded-soft-xs border-b",
            disabled ? "border-soft-text-disabled" : "border-soft-brand-text",
          )}
        >
          <PressLayer pressed={pressed} className="rounded-soft-xs" />
          <Text
            className={cx(
              size === "lg" ? "text-soft-lg" : "text-soft-md",
              disabled ? "text-soft-text-disabled" : "text-soft-brand-text",
            )}
          >
            {label}
          </Text>
          {external && <ExternalLinkIcon size={16} color={iconColor} />}
        </View>
      )}
    </Pressable>
  );
}

function InlineLink({ label, onPress, disabled: wantsDisabled, testID }: LinkBase) {
  const disabled = useDisabled(wantsDisabled);
  const [pressed, setPressed] = useState(false);
  return (
    <Text
      disabled={disabled}
      // 不用系统自带的按下效果
      suppressHighlighting
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      testID={testID}
      className={cx(
        "underline",
        disabled ? "text-soft-text-disabled" : "text-soft-brand-text",
        pressed && "bg-soft-bg-pressed",
      )}
    >
      {label}
    </Text>
  );
}
