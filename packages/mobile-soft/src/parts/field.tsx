import { type TextInputHandle, useTextInput } from "@ui/base-native/text-input";
import { type ComponentProps, type ReactNode, type Ref, useEffect } from "react";
import { Pressable, type PressableProps, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { cx, mergeClasses, useColor } from "../common/lib";
import { move } from "../common/motion";
import { StatusIcon } from "../feedback/status-icon";
import { withClasses } from "./classes";
import { Text, TextInput } from "../common/text";

// 几种输入框共用的部分：框、标签、描边、说明。文本框、密码框、选择框用 Field，
// 多行文本、搜索框、验证码的结构不同，只取其中的几样。
// 焦点、读屏和标签要不要收起在基础库的 useTextInput 里，这里只管画。

/** 没填时标签当作提示文字，留在原位。出错和禁用时，如果有提示文字就让出位置给它 */
export { isLabelCollapsed as isCollapsed } from "@ui/base-native/text-input";

/** 系统输入框的属性原样传下去；这里列出的由组件自己管 */
export type InputProps = Omit<
  ComponentProps<typeof TextInput>,
  "value" | "onChangeText" | "editable" | "readOnly" | "className" | "style" | "multiline" | "ref"
>;

/** 几种框都有的属性 */
export type FieldProps = {
  label: string;
  /** 框下面的说明；有 error 时换成错误文字 */
  helper?: string;
  error?: string;
  disabled?: boolean;
  /** 没填时右侧的要求，例如“必填” */
  requirement?: string;
  /** 放在白色面板或对话框里：改用凹陷底色，不加影子 */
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

/**
 * 框的底色、影子和平时的那圈描边，单独一层放在内容下面。
 * 描边一直写着，不能填时换成和底色一样的颜色盖住，iOS 切换状态时才不会闪。
 * 没有阴影时也要写 shadow-none：阴影类带变量，去掉它会让里面的内容重新挂载
 */
export function FieldSurface({
  disabled = false,
  readOnly = false,
  sunken = false,
  raised = false,
  error = false,
  className = "rounded-soft-xl",
  background,
}: {
  disabled?: boolean;
  /** 只读用凹陷底色 */
  readOnly?: boolean;
  /** 放在白色面板里：改用凹陷底色，不加影子 */
  sunken?: boolean;
  /** 消息输入栏：深色下比面板再亮一层 */
  raised?: boolean;
  error?: boolean;
  /** 圆角 */
  className?: string;
  /** 使用方写的底色、影子、描边 */
  background?: string;
}) {
  const fill = disabled
    ? "border-soft-bg-disabled bg-soft-bg-disabled shadow-none"
    : readOnly
      ? "border-soft-bg-sunken bg-soft-bg-sunken shadow-none"
      : sunken
        ? "border-soft-border-strong bg-soft-bg-sunken shadow-none"
        : raised
          ? "border-soft-border-strong bg-soft-bg-raised shadow-soft-sm"
          : "border-soft-border-strong bg-soft-bg-surface shadow-soft-sm";
  const own = cx("absolute inset-0 border", fill, className);
  return (
    <View
      pointerEvents="none"
      className={
        background
          ? // 使用方自己写了描边的，出错时换成出错的那圈，不然会看到两圈
            mergeClasses(own, background, error && "border-[1.5px] border-soft-error-text")
          : own
      }
    />
  );
}

/** 描边画在框里面，变粗时内容不会跟着动。放在内容后面，圆角和框一致 */
export function FieldOutline({
  active,
  error = false,
  className = "rounded-soft-xl",
}: {
  active: boolean;
  error?: boolean;
  className?: string;
}) {
  // 两种描边各画一层，淡入淡出时颜色不会变脏
  const layer = (visible: boolean, border: string) => (
    <View
      pointerEvents="none"
      className={cx(
        "absolute inset-0 transition-opacity duration-100",
        visible ? "opacity-100" : "opacity-0",
        border,
        className,
      )}
    />
  );
  return (
    <>
      {layer(active && !error, "border-2 border-soft-border-focus")}
      {layer(error, "border-[1.5px] border-soft-error-text")}
    </>
  );
}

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

/** 框下面的一行：说明，出错时换成错误文字 */
export function FieldNote({
  helper,
  error,
  disabled = false,
  className = "px-1",
  textClassName,
}: Pick<FieldProps, "helper" | "error" | "disabled" | "className"> & {
  /** 说明和错误文字的类名 */
  textClassName?: string;
}) {
  const note = error ?? helper;
  if (!note) return null;
  return (
    <View className={cx("flex-row gap-1", className)} accessibilityLiveRegion="polite">
      {error && (
        <View className="pt-0.5">
          <StatusIcon tone="error" size={16} />
        </View>
      )}
      <Text
        className={withClasses(
          cx(
            "flex-1 text-soft-sm",
            disabled
              ? "text-soft-text-disabled"
              : error
                ? "text-soft-error-text"
                : "text-soft-text-secondary",
          ),
          textClassName,
        )}
      >
        {note}
      </Text>
    </View>
  );
}

/** 默认高 60 的框（变量 field；低于 58 不起作用，里面的两行和留白撑着）：左边 leading，中间标签和内容，右边填写要求和 trailing。其余属性传给可点的那一块 */
export function Field({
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
}: FieldProps &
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
  FieldProps & {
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
  sunken,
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
  // 标签正占着输入的位置
  const covered = input.collapsed && !hideLabel;
  // 凹陷底色上的占位文字深一档，不然对比度不到 4.5
  const placeholderColor = useColor(
    disabled ? "text-disabled" : sunken || readOnly ? "text-secondary" : "text-tertiary",
  );
  const caretColor = useColor("border-focus");

  return (
    <Field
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
    </Field>
  );
}
