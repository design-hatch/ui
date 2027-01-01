import { type ComponentRef, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { usePressable } from "@ui/base-native/pressable";
import { Environment, useSurface } from "../common/environment";
import { ChevronRightIcon } from "../common/icons";
import { cx, type IconComponent, useColor } from "../common/lib";
import { Text } from "../common/text";
import { withClasses } from "../parts/classes";

export type DescriptionListProps = {
  /**
   * 去掉底色、影子和左右的留白。放在弹层、对话框、卡片这些白色的容器里会自己去掉，不用传；
   * 传了就按传的
   */
  plain?: boolean;
  /** 只用来排布 */
  className?: string;
  /** 几个 DescriptionItem */
  children: ReactNode;
};

/** 描述列表 DescriptionList：成对写出名称和内容，只看不改；能改的用列表项 */
export function DescriptionList({ plain: wantsPlain, className, children }: DescriptionListProps) {
  const surface = useSurface();
  const plain = wantsPlain ?? surface === "surface";
  return (
    <View
      className={cx(
        "py-2",
        !plain && "rounded-soft-2xl bg-soft-bg-surface px-4 shadow-soft-sm",
        className,
      )}
    >
      {/* 自己是白色的卡片时告诉里面；去掉底色的沿用外面的 */}
      <Environment surface={plain ? undefined : "surface"}>{children}</Environment>
    </View>
  );
}

export type DescriptionItemClassNames = {
  /** 这一行：留白、对齐，例如 items-center */
  box?: string;
  /** 名称的字样 */
  label?: string;
  /** 内容传文字时的字样，例如要留意的一项换个颜色、合计的一行放大加粗 */
  value?: string;
};

export type DescriptionItemProps = {
  /** 按部位加类名，改局部的样子 */
  classNames?: DescriptionItemClassNames;
  /** 这一项的名称，例如“下单时间” */
  label: string;
  /** 传文字用默认的字样，两行放不下时自动改成上下排；传节点原样放，不会自动改 */
  value: ReactNode;
  /**
   * 名称和内容怎么排，默认 inline
   *
   * - `inline`：左右排。内容两行放不下时自动改成上下排
   * - `stacked`：一直上下排，内容本来就长时用
   */
  layout?: "inline" | "stacked";
  /** 能点的才传，例如点了复制、点开看详情：整行都能点，尾部多一个图标 */
  onPress?: () => void;
  /** 尾部的图标，大小 20。传了 onPress 时默认是向右的箭头，表示能点开 */
  icon?: IconComponent;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/** 左右排时内容最高到这里：text-soft-lg 一行高 24，两行 48，多出半行就是第三行了 */
const MAX_HEIGHT = 60;

/** 描述项 DescriptionItem：放进 DescriptionList */
export function DescriptionItem({
  label,
  value,
  layout = "inline",
  onPress,
  icon,
  classNames,
  testID,
}: DescriptionItemProps) {
  const iconColor = useColor("text-secondary");
  const content = useRef<ComponentRef<typeof Text>>(null);
  // 记下放不下的是哪一段内容，换了内容再从左右排量起
  const [tooLong, setTooLong] = useState<string>();
  const text = typeof value === "string" ? value : undefined;
  const inline = layout !== "stacked" && (text === undefined || tooLong !== text);
  useLayoutEffect(() => {
    if (!inline || text === undefined) return;
    // 这里量是同步的，改成上下排以后才显示出来，不会闪
    content.current?.measure((_x, _y, width, height) => {
      if (width > 0 && height > MAX_HEIGHT) setTooLong(text);
    });
  }, [inline, label, text]);
  const Icon = icon ?? (onPress ? ChevronRightIcon : undefined);
  // 一行高 40，点按区域按量到的高度补到 48
  const { props } = usePressable({ onPress });

  const row = (pressed: boolean) => (
    <View className={withClasses(cx("py-2", inline ? "flex-row gap-4" : "gap-1"), classNames?.box)}>
      <Text
        className={withClasses(
          cx("text-soft-lg text-soft-text-secondary", inline && "max-w-[50%]"),
          classNames?.label,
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
        {text === undefined ? (
          <View className={cx("flex-1", inline && "items-end")}>{value}</View>
        ) : (
          <Text
            ref={content}
            className={withClasses(
              cx("flex-1 text-soft-lg text-soft-text-primary", inline && "text-right"),
              classNames?.value,
            )}
          >
            {text}
          </Text>
        )}
        {Icon && <Icon size={20} color={iconColor} />}
      </View>
    </View>
  );

  if (!onPress) {
    return <View testID={testID}>{row(false)}</View>;
  }
  return (
    <Pressable {...props} testID={testID}>
      {({ pressed }) => row(pressed)}
    </Pressable>
  );
}
