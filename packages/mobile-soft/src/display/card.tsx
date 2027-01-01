import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { usePressable } from "@ui/base-native/pressable";
import { Environment } from "../common/environment";
import { cx } from "../common/lib";
import { PressLayer } from "../common/press-layer";
import { withClasses } from "../parts/classes";

export type CardClassNames = {
  /** 放内容的那一块：四周的留白、几样之间的间隔 */
  content?: string;
  /** 最下面的一行：最小高、间隔 */
  footer?: string;
  /** 圆角 */
  shape?: string;
  /** 底色、影子 */
  background?: string;
};

export type CardProps = {
  classNames?: CardClassNames;
  /** 卡片的上边，铺到卡片的三条边，被圆角裁切，例如一张图。高度由放进来的自己定 */
  header?: ReactNode;
  /** 主体，从上往下排，间隔 4 */
  children: ReactNode;
  /** 最下面的一行，从左往右排，最矮 24。有 actions 时右边给它让出位置 */
  footer?: ReactNode;
  /**
   * 右下角的操作，例如一个 sm 的 IconButton。和卡片并列，不在可点的那一块里面：
   * 读屏会把可点的卡片念成一整块，放在里面就点不到了
   */
  actions?: ReactNode;
  /** 点整张卡片时调用。不传就只是一块面板，里面可以放按钮这些能点的 */
  onPress?: () => void;
  /** 选中：描一圈边，读屏念出选中 */
  selected?: boolean;
  /** 不能点，读屏念成不可用。里面带 tone 的文字自己变淡，别的内容用 useDisabled 读了自己处理 */
  disabled?: boolean;
  /**
   * 读屏念整张卡片的话。能点的卡片不传就念里面的文字；
   * 不能点的卡片传了才合成一块念，不传就里面的各念各的，放在里面的按钮才点得到
   */
  accessibilityLabel?: string;
  /** 只用来排布，例如 flex-1 */
  className?: string;
  testID?: string;
};

/**
 * 卡片 Card：一块白色的圆角面板，上边、主体、底下一行和右下角的操作都自己放。整张卡片是一个点击目标。
 * 里面的输入框、筛选标签、列表分组知道自己在白色上，会换成凹陷底色
 */
export function Card({
  header,
  children,
  footer,
  actions,
  onPress,
  selected = false,
  disabled = false,
  accessibilityLabel,
  className,
  classNames,
  testID,
}: CardProps) {
  // 卡片常当列表里的一条用，外面可能包着左滑操作：横着划过不算点击
  const { props, view, swept } = usePressable({
    onPress,
    disabled,
    selected,
    label: accessibilityLabel,
    row: true,
  });
  const shape = withClasses("rounded-soft-2xl", classNames?.shape);

  const content = (pressed: boolean) => (
    <View className={cx("overflow-hidden", shape)}>
      <PressLayer pressed={pressed} />
      <Environment surface="surface" pressed={pressed} disabled={disabled}>
        {header}
        <View
          className={withClasses(
            cx("gap-1 px-4 pb-4", header === undefined ? "pt-4" : "pt-3"),
            classNames?.content,
          )}
        >
          {children}
          {(footer !== undefined || actions !== undefined) && (
            // 右边给右下角的操作让出位置：32 的控件露出 20 的图标，再隔开 8
            <View
              className={withClasses(
                cx("min-h-6 flex-row items-center gap-2 pt-1", actions !== undefined && "pr-7"),
                classNames?.footer,
              )}
            >
              {footer}
            </View>
          )}
        </View>
      </Environment>
      {/* 描边画在最上面，盖住上边那张图的边 */}
      <View
        pointerEvents="none"
        className={cx(
          "absolute inset-0 border-2 border-soft-border-selected transition-opacity duration-100",
          shape,
          selected ? "opacity-100" : "opacity-0",
        )}
      />
    </View>
  );

  return (
    // 影子和裁切不能放在同一层，否则 iOS 上影子会被裁掉
    <View
      className={withClasses(
        withClasses(cx("bg-soft-bg-surface shadow-soft-sm", shape), classNames?.background),
        className,
      )}
    >
      {onPress ? (
        <Pressable {...props} testID={testID}>
          {({ pressed }) => content(pressed && !swept)}
        </Pressable>
      ) : (
        // 不能点的卡片里可能放着按钮：没给整张的念法就不合成一块，里面的各念各的
        <View accessible={accessibilityLabel !== undefined} {...view} testID={testID}>
          {content(false)}
        </View>
      )}
      {actions !== undefined && (
        // 32 的控件离右边和下边各 10，里面 20 的图标正好离边 16，和内容的留白对齐
        <View className="absolute bottom-2.5 right-2.5 flex-row">
          <Environment surface="surface" disabled={disabled}>
            {actions}
          </Environment>
        </View>
      )}
    </View>
  );
}
