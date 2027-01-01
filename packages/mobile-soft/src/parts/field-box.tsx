import { type TextInputHandle, useTextInput } from "@ui/base-native/text-input";
import { type ComponentProps, type ReactNode, type Ref, useEffect } from "react";
import { Pressable, type PressableProps, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useSunken } from "../common/environment";
import { FieldNote, FieldOutline, FieldSurface } from "../common/field";
import { cx, useColor } from "../common/lib";
import { move } from "../common/motion";
import { withClasses } from "./classes";
import { Text, TextInput } from "../common/text";

// 几种输入框共用的部分：框、标签、描边、说明。文本框、密码框、选择框用 FieldBox，
// 多行文本、搜索框、验证码的结构不同，只取其中的几样。
// 焦点、读屏和标签要不要收起在基础库的 useTextInput 里，这里只管画。

// 底、描边和说明在 common/field.tsx，应用自己拼表单项时也用得到；这里转出给几种输入框
export { FieldNote, FieldOutline, FieldSurface };

/** 没填时标签当作提示文字，留在原位。出错和禁用时，如果有提示文字就让出位置给它 */
export { isLabelCollapsed as isCollapsed } from "@ui/base-native/text-input";

/** 系统输入框的属性原样传下去；这里列出的由组件自己管 */
export type InputProps = Omit<
  ComponentProps<typeof TextInput>,
  "value" | "onChangeText" | "editable" | "readOnly" | "className" | "style" | "multiline" | "ref"
>;

/** 几种框都有的属性 */
export type FieldBoxProps = {
  label: string;
  /** 框下面的说明；有 error 时换成错误文字 */
  helper?: string;
  error?: string;
  disabled?: boolean;
  /** 没填时右侧的要求，例如“必填” */
  requirement?: string;
  /** 改用凹陷底色，不加影子。放在卡片、弹层、对话框这些白色的容器里会自己换，不用传；传了就按传的 */
  sunken?: boolean;
  className?: string;
};

/** 框里和框下面能指定类名的部位 */
export type FieldClassNames = {
  /** 框：最小高、留白、间隔 */
  box?: string;
  /** 圆角 */
  shape?: string;
  /** 底色、影子、固定的描边。写了底色会盖住禁用、只读的底色 */
  background?: string;
  /** 标签，缩小前后是同一组类名，所以不要改字号。写了颜色会盖住出错、禁用这些状态的颜色 */
  label?: string;
  /** 输入的文字 */
  input?: string;
  /** 框下面的说明和错误文字 */
  note?: string;
};

type FieldState = {
  /** 正在填或正在选 */
  active: boolean;
  error?: string;
  disabled?: boolean;
  readOnly?: boolean;
  /** 在凹陷底色上：字深一档才看得清 */
  sunken?: boolean;
};

/** 大字是 16，缩小后是 12 */
const SMALL = 12 / 16;

/**
 * 会缩到上面的标签。移动时缩放大字，停下来换成真正的 12 号字，所以有两份，同一时刻只看得到一份。
 * offset 是标签留在原位时离顶部多远
 */
export function FieldLabel({
  label,
  collapsed,
  offset = 0,
  active,
  error,
  disabled,
  readOnly,
  sunken,
  className,
}: FieldState & { label: string; collapsed: boolean; offset?: number; className?: string }) {
  const progress = useSharedValue(collapsed ? 0 : 1);
  useEffect(() => {
    progress.set(move(collapsed ? 0 : 1, "fast"));
  }, [collapsed, progress]);

  const small = useAnimatedStyle(() => ({ opacity: progress.get() === 1 ? 1 : 0 }));
  const large = useAnimatedStyle(() => ({
    opacity: progress.get() === 1 ? 0 : 1,
    transform: [
      { translateY: (1 - progress.get()) * offset },
      { scale: 1 - (1 - SMALL) * progress.get() },
    ],
  }));

  const color = disabled
    ? "text-soft-text-disabled"
    : error
      ? "text-soft-error-text"
      : active
        ? "text-soft-brand-text"
        : readOnly || sunken
          ? "text-soft-text-secondary"
          : "text-soft-text-tertiary";
  const text = (size: string, numberOfLines?: number) => (
    <Text
      accessible={false}
      importantForAccessibility="no"
      numberOfLines={numberOfLines}
      className={withClasses(cx("transition-colors duration-100", size, color), className)}
    >
      {label}
    </Text>
  );
  return (
    <>
      <Animated.View style={small}>{text("text-soft-xs", collapsed ? 1 : undefined)}</Animated.View>
      <Animated.View
        pointerEvents="none"
        style={[
          { position: "absolute", top: 0, left: 0, right: 0, transformOrigin: "left top" },
          large,
        ]}
      >
        {text("text-soft-lg", 1)}
      </Animated.View>
    </>
  );
}

/** 没填时右侧的“必填”“选填”。读屏不单独念，控件的名字用基础库的 spokenLabel 接上它 */
export function FieldRequirement({ sunken, children }: { sunken?: boolean; children: string }) {
  return (
    <Text
      accessible={false}
      importantForAccessibility="no"
      className={cx(
        "text-soft-xs",
        sunken ? "text-soft-text-secondary" : "text-soft-text-tertiary",
      )}
    >
      {children}
    </Text>
  );
}

/** 默认高 60 的框（变量 field；低于 58 不起作用，里面的两行和留白撑着）：左边 leading，中间标签和内容，右边填写要求和 trailing。其余属性传给可点的那一块 */
export function FieldBox({
  label,
  hideLabel = false,
  collapsed,
  active,
  helper,
  error,
  disabled = false,
  readOnly = false,
  requirement,
  sunken = false,
  leading,
  trailing,
  children,
  className,
  classNames,
  ...pressable
}: FieldBoxProps &
  FieldState & {
    classNames?: FieldClassNames;
    collapsed: boolean;
    hideLabel?: boolean;
    leading?: ReactNode;
    trailing?: ReactNode;
    children: ReactNode;
  } & Omit<PressableProps, "children" | "className" | "style" | "disabled">) {
  return (
    <View className={withClasses("gap-1.5", className)}>
      <Pressable
        {...pressable}
        disabled={disabled || readOnly}
        className={withClasses(
          "min-h-soft-field flex-row items-center gap-3 px-4 py-2",
          classNames?.box,
        )}
      >
        <FieldSurface
          disabled={disabled}
          readOnly={readOnly}
          sunken={sunken}
          error={Boolean(error)}
          className={withClasses("rounded-soft-xl", classNames?.shape)}
          background={classNames?.background}
        />
        {leading}
        {/* 有标签时固定留出两行的高度，标签在 42 里上移，框不会跟着动 */}
        <View className={cx("flex-1 justify-center", !hideLabel && "min-h-[42px]")}>
          {!hideLabel && (
            <FieldLabel
              label={label}
              collapsed={collapsed}
              offset={9}
              active={active}
              error={error}
              disabled={disabled}
              readOnly={readOnly}
              sunken={sunken}
              className={classNames?.label}
            />
          )}
          {children}
        </View>
        {requirement && collapsed && (
          <FieldRequirement sunken={sunken}>{requirement}</FieldRequirement>
        )}
        {trailing}
        <FieldOutline
          active={active}
          error={Boolean(error)}
          className={withClasses("rounded-soft-xl", classNames?.shape)}
        />
      </Pressable>
      <FieldNote
        helper={helper}
        error={error}
        disabled={disabled}
        textClassName={classNames?.note}
      />
    </View>
  );
}

export type InputFieldProps = InputProps &
  FieldBoxProps & {
    ref?: Ref<TextInputHandle>;
    value: string;
    onChangeText?: (value: string) => void;
    readOnly?: boolean;
    /** 不显示标签，例如对话框里标题已经说明了要填什么；读屏仍会念出来 */
    hideLabel?: boolean;
  };

/** 单行输入：文本框和密码框都是它，只有左右两边放的东西不同 */
export function InputField({
  ref,
  label,
  value,
  onChangeText,
  helper,
  error,
  disabled = false,
  readOnly = false,
  requirement,
  sunken: wantsSunken,
  hideLabel = false,
  className,
  classNames,
  leading,
  trailing,
  placeholder,
  onFocus,
  onBlur,
  autoFocus,
  ...rest
}: InputFieldProps & {
  classNames?: FieldClassNames;
  leading?: ReactNode;
  trailing?: (focused: boolean) => ReactNode;
}) {
  const input = useTextInput({
    ref,
    label,
    requirement,
    value,
    onChangeText,
    helper,
    error,
    disabled,
    readOnly,
    placeholder,
    autoFocus,
    onFocus,
    onBlur,
  });
  const sunken = useSunken(wantsSunken);
  // 标签正占着输入的位置
  const covered = input.collapsed && !hideLabel;
  // 凹陷底色上的占位文字深一档，不然对比度不到 4.5
  const placeholderColor = useColor(
    disabled ? "text-disabled" : sunken || readOnly ? "text-secondary" : "text-tertiary",
  );
  const caretColor = useColor("border-focus");

  return (
    <FieldBox
      {...input.box}
      label={label}
      hideLabel={hideLabel}
      collapsed={input.collapsed}
      active={input.focused}
      helper={helper}
      error={error}
      // 禁用和只读的底色不同，分开传，不用 box 里合在一起的 disabled
      disabled={disabled}
      readOnly={readOnly}
      requirement={requirement}
      sunken={sunken}
      leading={leading}
      trailing={trailing?.(input.focused)}
      className={className}
      classNames={classNames}
    >
      {/* 标签在中间时，输入框透明地盖在上面，点按、自动填充和读屏都照常 */}
      <TextInput
        {...rest}
        {...input.field}
        placeholder={covered ? undefined : placeholder}
        placeholderTextColor={placeholderColor}
        selectionColor={caretColor}
        className={withClasses(
          cx(
            "p-0 text-soft-lg",
            covered ? "absolute inset-0" : "min-h-6",
            disabled ? "text-soft-text-disabled" : "text-soft-text-primary",
          ),
          classNames?.input,
        )}
      />
    </FieldBox>
  );
}
