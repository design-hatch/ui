import { type ComponentRef, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { usePressable } from "@ui/base-native/pressable";
import { ChevronRightIcon } from "../common/icons";
import { cx, type IconComponent, useColor } from "../common/lib";
import { Text } from "../common/text";

export type DescriptionListProps = {
  /** 放进弹层时打开：去掉底色、影子和左右的留白 */
  plain?: boolean;
  /** 只用来排布 */
  className?: string;
  children: ReactNode;
};

/** 描述列表 DescriptionList：成对写出名称和内容，只看不改；能改的用列表项 */
export function DescriptionList({ plain = false, className, children }: DescriptionListProps) {
  return (
    <View
      className={cx(
        "py-2",
        !plain && "rounded-soft-2xl bg-soft-bg-surface px-4 shadow-soft-sm",
        className,
      )}
    >
      {children}
    </View>
  );
}

export type DescriptionItemProps = {
  label: string;
  value: string;
  /** warning 是要留意的一项，例如“还缺一张照片”，内容用橙色；话要说清楚，不能只靠颜色 */
  tone?: "default" | "warning";
  /**
   * inline 左右排，内容两行放不下时自动改成上下排，不会省略；stacked 一直上下排。
   * total 是费用这类要加总的最后一行，名称和内容都放大加粗
   */
  layout?: "inline" | "stacked" | "total";
  /** 能复制或能点开的才传：尾部多一个图标，整行都能点 */
  action?: {
    /** 点了会怎样，读屏会念，例如“复制” */
    label: string;
    onPress: () => void;
    /** 默认是向右的箭头，表示能点开；复制用 icons.tsx 里的 CopyIcon */
    icon?: IconComponent;
  };
  testID?: string;
};

/** 左右排时内容最高到这里：text-soft-lg 一行高 24，两行 48，多出半行就是第三行了 */
const MAX_HEIGHT = 60;

/** 描述项 DescriptionItem：放进 DescriptionList */
export function DescriptionItem({
  label,
  value,
  tone = "default",
  layout = "inline",
  action,
  testID,
}: DescriptionItemProps) {
  const iconColor = useColor("text-secondary");
  const content = useRef<ComponentRef<typeof Text>>(null);
  // 记下放不下的是哪一段内容，换了内容再从左右排量起
  const [tooLong, setTooLong] = useState<string>();
  const total = layout === "total";
  const inline = layout !== "stacked" && tooLong !== value;
  useLayoutEffect(() => {
    if (!inline) return;
    // 这里量是同步的，改成上下排以后才显示出来，不会闪
    content.current?.measure((_x, _y, width, height) => {
      if (width > 0 && height > MAX_HEIGHT) setTooLong(value);
    });
  }, [inline, label, value]);
  const Icon = action && (action.icon ?? ChevronRightIcon);
  const spoken = `${label}，${value}`;
  // 一行高 40，点按区域按量到的高度补到 48
  const { props } = usePressable({ onPress: action?.onPress, label: spoken });

  const row = (pressed: boolean) => (
    <View className={cx("py-2", inline ? "flex-row gap-4" : "gap-1", total && "items-center")}>
      <Text
        className={cx(
          "text-soft-lg",
          total ? "font-soft-semibold text-soft-text-primary" : "text-soft-text-secondary",
          inline && "max-w-[50%]",
        )}
      >
        {label}
      </Text>
      <View
        className={cx(
          "flex-row items-center gap-2 transition-opacity duration-100",
          inline && "flex-1",
          pressed ? "opacity-60" : "opacity-100",
        )}
      >
        <Text
          ref={content}
          className={cx(
            "flex-1",
            total ? "text-soft-xl font-soft-bold" : "text-soft-lg",
            tone === "warning" ? "text-soft-warning-text" : "text-soft-text-primary",
            inline && "text-right",
          )}
        >
          {value}
        </Text>
        {Icon && <Icon size={20} color={iconColor} />}
      </View>
    </View>
  );

  if (!action) {
    return (
      <View accessible accessibilityLabel={spoken} testID={testID}>
        {row(false)}
      </View>
    );
  }
  return (
    <Pressable {...props} accessibilityHint={action.label} testID={testID}>
      {({ pressed }) => row(pressed)}
    </Pressable>
  );
}
