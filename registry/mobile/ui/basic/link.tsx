import { useState } from "react";
import { Pressable, View } from "react-native";
import { ExternalLinkIcon } from "@/components/ui/icons";
import { cx, useColor } from "@/components/ui/lib";
import { PressLayer } from "@/components/ui/press-layer";
import { Text } from "@/components/ui/text";

type LinkBase = {
  /** 写清楚去哪里，例如“查看详情” */
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  testID?: string;
};

export type LinkProps = LinkBase &
  (
    | {
        inline?: false;
        /** lg 是 16 号字，md 是 14 号字，和旁边的文字一致 */
        size?: "lg" | "md";
        /** 会离开应用时打开，文字后面多一个图标 */
        external?: boolean;
        /** 只用来排布，例如 self-start */
        className?: string;
      }
    | {
        /** 写在一段会换行的文字里：放进 Text，字号跟随那段文字 */
        inline: true;
        size?: never;
        external?: never;
        className?: never;
      }
  );

/** 链接 Link：文字里的跳转，带下划线，不只靠颜色区分 */
export function Link(props: LinkProps) {
  return props.inline ? <InlineLink {...props} /> : <BlockLink {...props} />;
}

function BlockLink({
  label,
  onPress,
  disabled = false,
  size = "lg",
  external = false,
  className,
  testID,
}: Extract<LinkProps, { inline?: false }>) {
  const iconColor = useColor(disabled ? "text-disabled" : "brand-text");
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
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
            "flex-row items-center gap-1 rounded-ui-xs border-b",
            disabled ? "border-ui-text-disabled" : "border-ui-brand-text",
          )}
        >
          <PressLayer pressed={pressed} className="rounded-ui-xs" />
          <Text
            className={cx(
              size === "lg" ? "text-ui-lg" : "text-ui-md",
              disabled ? "text-ui-text-disabled" : "text-ui-brand-text",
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

function InlineLink({ label, onPress, disabled = false, testID }: LinkBase) {
  const [pressed, setPressed] = useState(false);
  return (
    <Text
      accessibilityRole="link"
      accessibilityState={{ disabled }}
      disabled={disabled}
      // 不用系统自带的按下效果
      suppressHighlighting
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      testID={testID}
      className={cx(
        "underline",
        disabled ? "text-ui-text-disabled" : "text-ui-brand-text",
        pressed && "bg-ui-bg-pressed",
      )}
    >
      {label}
    </Text>
  );
}
