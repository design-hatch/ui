/*
 * 各种输入框共用的框：标签、填写要求、左右两边放的东西和下面的说明。
 *
 * 一般直接用 FieldBox，结构不同的只取用得上的。焦点在基础库的 text-input 里，标签要不要收起在 label-state 里，这里只管画。
 */

import * as Field from "@ui/base-native/text-input";
import {
  type ComponentProps,
  type ComponentType,
  type ReactNode,
  type Ref,
  useEffect,
} from "react";
import { Pressable, type PressableProps, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useDisabled, useSunken } from "../common/environment";
import { FieldNote, FieldOutline, FieldSurface } from "../common/field";
import { cx, useColor } from "../common/lib";
import { move } from "../common/motion";
import { withClasses } from "./classes";
import { isLabelCollapsed } from "./label-state";
import { Text, type TextInput } from "../common/text";
import { Input } from "./input";

// 底、描边和说明在 common/field.tsx，应用自己拼表单项时也用得到；这里转出给几种输入框
export { FieldNote, FieldOutline, FieldSurface };

/** 系统输入框的属性原样传下去；这里列出的由组件自己管 */
export type InputProps = Omit<
  ComponentProps<typeof TextInput>,
  "value" | "onChangeText" | "editable" | "readOnly" | "className" | "style" | "multiline" | "ref"
>;

/** 几种框都有的属性 */
export type FieldCommonProps = {
  /** 标签，写要填什么，例如“手机号” */
  label: string;
  /** 框下面的说明；有 error 时换成错误文字 */
  helper?: string;
  /** 出错的原因，显示在框下面，代替 helper，框描一圈错误色。不传就是没出错 */
  error?: string;
  /** 禁用：变灰，不能填。所在的容器禁用时跟着禁用，不用再传。默认不禁用 */
  disabled?: boolean;
  /** 没填时右侧的要求，例如“必填” */
  requirement?: string;
  /** 改用凹陷底色，不加影子。放在卡片、弹层、对话框这些白色的容器里会自己换，不用传；传了就按传的 */
  sunken?: boolean;
  /** 最外层，用来排布，例如 mt-4 */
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
  /** 出错的原因。传了标签就换成错误色 */
  error?: string;
  /** 禁用的样子 */
  disabled?: boolean;
  /** 只读的样子 */
  readOnly?: boolean;
  /** 在凹陷底色上：字深一档才看得清 */
  sunken?: boolean;
};

/** 大字是 16，缩小后是 12 */
const SMALL = 12 / 16;

export type FieldLabelProps = FieldState & {
  /** 标签的文字 */
  label: string;
  /** 标签留在输入的位置上，没有缩到上面 */
  collapsed: boolean;
  /** 标签留在原位时离顶部多远，默认 0 */
  offset?: number;
  /** 使用方给标签写的类名 */
  className?: string;
};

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
}: FieldLabelProps) {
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
    ? "text-ui-text-disabled"
    : error
      ? "text-ui-error-text"
      : active
        ? "text-ui-brand-text"
        : readOnly || sunken
          ? "text-ui-text-secondary"
          : "text-ui-text-tertiary";
  const text = (size: string, numberOfLines?: number) => (
    <Text
      numberOfLines={numberOfLines}
      className={withClasses(cx("transition-colors duration-100", size, color), className)}
    >
      {label}
    </Text>
  );
  return (
    <>
      <Animated.View style={small}>{text("text-ui-xs", collapsed ? 1 : undefined)}</Animated.View>
      <Animated.View
        pointerEvents="none"
        style={[
          { position: "absolute", top: 0, left: 0, right: 0, transformOrigin: "left top" },
          large,
        ]}
      >
        {text("text-ui-lg", 1)}
      </Animated.View>
    </>
  );
}

export type FieldRequirementProps = {
  /** 在凹陷底色上：字深一档才看得清 */
  sunken?: boolean;
  /** 填写要求，例如“必填” */
  children: string;
};

/** 没填时右侧的“必填”“选填” */
export function FieldRequirement({ sunken, children }: FieldRequirementProps) {
  return (
    <Text className={cx("text-ui-xs", sunken ? "text-ui-text-secondary" : "text-ui-text-tertiary")}>
      {children}
    </Text>
  );
}

export type FieldBoxProps = FieldCommonProps &
  FieldState & {
    /** 可点的那一块用什么画，默认是系统的 Pressable。里面有输入框时传基础库的 Box */
    as?: ComponentType<PressableProps>;
    /** 按部位加类名，改局部的样子 */
    classNames?: FieldClassNames;
    /** 标签留在输入的位置上，没有缩到上面。这时右侧显示填写要求 */
    collapsed: boolean;
    /** 不显示标签，默认显示 */
    hideLabel?: boolean;
    /** 框里左边放的内容 */
    leading?: ReactNode;
    /** 框里右边放的内容 */
    trailing?: ReactNode;
    /** 标签下面的内容，例如输入框、选好的文字 */
    children: ReactNode;
  } & Omit<PressableProps, "children" | "className" | "style" | "disabled">;

/** 默认高 60 的框（变量 field；低于 58 不起作用，里面的两行和留白撑着）：左边 leading，中间标签和内容，右边填写要求和 trailing。其余属性传给可点的那一块 */
export function FieldBox({
  as: Box = Pressable,
  label,
  hideLabel = false,
  collapsed,
  active,
  helper,
  error,
  disabled: wantsDisabled,
  readOnly = false,
  requirement,
  sunken = false,
  leading,
  trailing,
  children,
  className,
  classNames,
  ...pressable
}: FieldBoxProps) {
  const disabled = useDisabled(wantsDisabled);
  return (
    <View className={withClasses("gap-1.5", className)}>
      <Box
        {...pressable}
        disabled={disabled || readOnly}
        className={withClasses(
          "min-h-ui-field flex-row items-center gap-3 px-4 py-2",
          classNames?.box,
        )}
      >
        <FieldSurface
          disabled={disabled}
          readOnly={readOnly}
          sunken={sunken}
          error={Boolean(error)}
          className={withClasses("rounded-ui-xl", classNames?.shape)}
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
          className={withClasses("rounded-ui-xl", classNames?.shape)}
        />
      </Box>
      <FieldNote
        helper={helper}
        error={error}
        disabled={disabled}
        textClassName={classNames?.note}
      />
    </View>
  );
}

/** 文本框和密码框都有的属性 */
export type InputCommonProps = InputProps &
  FieldCommonProps & {
    /** 从外面让它开始输入，拿到的是带 focus 的 TextInputHandle */
    ref?: Ref<Field.TextInputHandle>;
    /** 输入框里的文字，由使用方保存 */
    value: string;
    /** 文字变了就调用，参数是改完以后的全部文字 */
    onChangeText?: (value: string) => void;
    /** 只读：能看不能改，也不能聚焦，底色换成凹陷的。默认不是只读 */
    readOnly?: boolean;
    /** 不显示标签，例如对话框里标题已经说明了要填什么 */
    hideLabel?: boolean;
  };

export type InputFieldProps = InputCommonProps & {
  /** 按部位加类名，改局部的样子 */
  classNames?: FieldClassNames;
  /** 框里左边放的内容 */
  leading?: ReactNode;
  /** 框里右边放的内容，参数是现在是不是正在输入 */
  trailing?: (focused: boolean) => ReactNode;
};

/** 单行输入：文本框和密码框都是它，只有左右两边放的东西不同 */
export function InputField({
  ref,
  label,
  value,
  onChangeText,
  helper,
  error,
  disabled: wantsDisabled,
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
}: InputFieldProps) {
  const disabled = useDisabled(wantsDisabled);
  const sunken = useSunken(wantsSunken);
  // 凹陷底色上的占位文字深一档，不然对比度不到 4.5
  const placeholderColor = useColor(
    disabled ? "text-disabled" : sunken || readOnly ? "text-secondary" : "text-tertiary",
  );
  const caretColor = useColor("border-focus");

  return (
    <Field.Root
      ref={ref}
      value={value}
      onChangeText={onChangeText}
      disabled={disabled}
      readOnly={readOnly}
      autoFocus={autoFocus}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      {({ focused, empty }) => {
        const collapsed = isLabelCollapsed({
          empty,
          active: focused,
          error,
          disabled,
          placeholder,
        });
        // 标签正占着输入的位置
        const covered = collapsed && !hideLabel;
        return (
          <FieldBox
            as={Field.Box}
            label={label}
            hideLabel={hideLabel}
            collapsed={collapsed}
            active={focused}
            helper={helper}
            error={error}
            disabled={disabled}
            readOnly={readOnly}
            requirement={requirement}
            sunken={sunken}
            leading={leading}
            trailing={trailing?.(focused)}
            className={className}
            classNames={classNames}
          >
            {/* 标签在中间时，输入框透明地盖在上面，点按和自动填充都照常 */}
            <Input
              {...rest}
              placeholder={covered ? undefined : placeholder}
              placeholderTextColor={placeholderColor}
              selectionColor={caretColor}
              className={withClasses(
                cx(
                  "p-0 text-ui-lg",
                  covered ? "absolute inset-0" : "min-h-6",
                  disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
                ),
                classNames?.input,
              )}
            />
          </FieldBox>
        );
      }}
    </Field.Root>
  );
}
