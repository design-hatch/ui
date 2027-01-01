import { useKeyboardOverlap } from "@ui/base-native/keyboard";
import { usePageBars } from "@ui/base-native/page-bars";
import { usePressable } from "@ui/base-native/pressable";
import { type ComponentRef, type ReactNode, useRef } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Environment, type Surface, useSurface } from "../common/environment";
import { FadeLayer } from "../common/fade-layer";
import { cx, type IconComponent, useColor } from "../common/lib";
import { PressLayer } from "../common/press-layer";
import { Text } from "../common/text";
import { useSides } from "../common/use-sides";
import { withClasses } from "../parts/classes";

/**
 * 底部操作栏的外形
 *
 * - `flat`：平时没有底色，内容滚到它下面时才加上，默认
 * - `raised`：一直是白色的面板，上边两个圆角
 * - `floating`：没有底色，两边和下面的空处留给内容，里面放悬浮的东西，例如 FloatingBar
 */
export type BottomBarVariant = "flat" | "raised" | "floating";

/** 放内容的那一块四周的留白，和它下面至少再留多少：按钮下面一共不少于 16 */
const BOXES = {
  flat: { box: "px-4 pb-1 pt-3", rest: 12 },
  raised: { box: "px-4 py-3.5", rest: 2 },
  floating: { box: "px-4 pb-2", rest: 8 },
} as const;

export type BottomBarClassNames = {
  /** 放内容的那一块：上边和左右的留白、里面怎么排。下边的留白和安全区一起算，不要改 */
  box?: string;
};

export type BottomBarProps = {
  /** 按部位加类名，改局部的样子 */
  classNames?: BottomBarClassNames;
  /** 里面放什么都行，默认从上往下排。要并排就在 classNames.box 里写 flex-row 和间隔 */
  children: ReactNode;
  /** 操作栏的外形，默认 flat */
  variant?: BottomBarVariant;
  /** 内容会滚到它下面：flat 加上底色和上边缘的影子。放在 Page 里不用传，页面会告诉它 */
  covering?: boolean;
  /** 放在什么上面，不传就看外面的环境。surface 是白色页面，遮住内容时底色跟着换成白色 */
  surface?: Surface;
  /** 弹出键盘时停在键盘上面。要让键盘盖住，或者外面已经让开了键盘，就关掉 */
  avoidKeyboard?: boolean;
  /** 只用来排布。盖在内容上面：absolute inset-x-0 bottom-0 */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/**
 * 底部操作栏 BottomBar：固定在页面底部的一块，放当前页面的主要操作，一级页面不用。
 * 只管位置和外形：自己让出底部安全区和宽屏的两边，键盘弹出时停在键盘上面
 */
export function BottomBar({
  children,
  variant = "flat",
  covering: wantsCovering,
  surface: wantsSurface,
  avoidKeyboard = true,
  className,
  classNames,
  testID,
}: BottomBarProps) {
  const insets = useSafeAreaInsets();
  const sides = useSides();
  const outer = useSurface();
  const page = usePageBars();
  const ref = useRef<ComponentRef<typeof View>>(null);
  const keyboard = useKeyboardOverlap(ref, avoidKeyboard);
  const surface = wantsSurface ?? outer;
  const covering = wantsCovering ?? page.covering ?? false;
  const { box, rest } = BOXES[variant];
  const floating = variant === "floating";

  return (
    <View
      ref={ref}
      testID={testID}
      pointerEvents={floating ? "box-none" : "auto"}
      style={{
        ...sides,
        // 没有底部安全区的机型，或者停在键盘上面时，下面也要留够
        paddingBottom: keyboard > 0 ? keyboard + rest : Math.max(insets.bottom, rest),
      }}
      className={className}
    >
      <FadeLayer
        visible={variant === "raised" || (covering && !floating)}
        // 影子朝上，主题里没有朝上的，只取它的颜色和模糊
        className={
          variant === "raised"
            ? "rounded-t-soft-3xl bg-soft-bg-surface shadow-[0_-4px_16px_var(--soft-shadow-sm-color)]"
            : cx(
                "shadow-[0_0_10px_var(--soft-shadow-sm-color)]",
                surface === "surface" ? "bg-soft-bg-surface" : "bg-soft-bg-page",
              )
        }
      />
      <Environment surface={variant === "raised" ? "surface" : surface}>
        <View
          pointerEvents={floating ? "box-none" : "auto"}
          className={withClasses(box, classNames?.box)}
        >
          {children}
        </View>
      </Environment>
    </View>
  );
}

export type BottomBarItemProps = {
  /** 文字上面的图标 */
  icon: IconComponent;
  /** 始终显示，尽量两个字 */
  label: string;
  /** 点按时调用 */
  onPress?: () => void;
  /** 用红色，例如删除。放在最后一项 */
  danger?: boolean;
  /** 禁用：变灰，不能点。默认不禁用 */
  disabled?: boolean;
  /** 只用来排布：并排平分写 flex-1，固定宽写 w-13 */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/** 操作栏里的一项 BottomBarItem：上面图标、下面两个字，高 52。几项并排放在 BottomBar 或 FloatingBar 里 */
export function BottomBarItem({
  icon: Icon,
  label,
  onPress,
  danger = false,
  disabled = false,
  className,
  testID,
}: BottomBarItemProps) {
  const iconColor = useColor(disabled ? "text-disabled" : danger ? "error-text" : "text-primary");
  const item = usePressable({ onPress, disabled });
  return (
    <Pressable {...item.props} className={className} testID={testID}>
      {({ pressed }) => (
        <View className="min-h-13 items-center justify-center gap-0.5">
          <PressLayer pressed={pressed} className="rounded-soft-full" />
          <Icon size={24} color={iconColor} />
          <Text
            numberOfLines={1}
            className={cx(
              "text-soft-2xs font-soft-medium",
              disabled
                ? "text-soft-text-disabled"
                : danger
                  ? "text-soft-error-text"
                  : "text-soft-text-primary",
            )}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
