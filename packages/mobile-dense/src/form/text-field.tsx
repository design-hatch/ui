import { usePressable } from "@ui/base-native/pressable";
import { type TextInputHandle, useTextInput } from "@ui/base-native/text-input";
import type { ComponentProps, ReactNode, Ref } from "react";
import { Pressable, View } from "react-native";
import { FadeLayer } from "../common/fade-layer";
import { CheckIcon, CircleAlertIcon, CloseIcon } from "../common/icons";
import { cx, type IconComponent, mergeClasses, useColor } from "../common/lib";
import { Text, TextInput } from "../common/text";

/** 从外面让它开始输入，例如键盘上点了“下一项” */
export type FieldRef = TextInputHandle;

export type TextFieldClassNames = {
  /** 框的高度、左右留白，里面几样的间隔 */
  box?: string;
  /** 框的圆角 */
  shape?: string;
  /** 框的底色和平时的描边 */
  background?: string;
  /** 框上方的标签 */
  label?: string;
  /** 输入的文字 */
  input?: string;
  /** 框下面的说明和错误文字 */
  note?: string;
};

export type TextFieldProps = Omit<
  ComponentProps<typeof TextInput>,
  "value" | "onChangeText" | "editable" | "readOnly" | "className" | "style" | "multiline" | "ref"
> & {
  /** 从外面让它开始输入，拿到的是带 focus 的 FieldRef */
  ref?: Ref<FieldRef>;
  /** 固定在框的上方 */
  label: string;
  /** 输入框里的文字，由使用方保存 */
  value: string;
  /** 文字变了就调用，参数是改完以后的全部文字 */
  onChangeText?: (value: string) => void;
  /** 框下面的说明；有 error 时换成错误文字 */
  helper?: string;
  /** 出错的原因，显示在框下面，代替 helper，框描一圈错误色。不传就是没出错 */
  error?: string;
  /** 已通过校验，右侧显示勾 */
  ok?: boolean;
  /** 禁用：变灰，不能填，右侧的文字操作也不能点。默认不禁用 */
  disabled?: boolean;
  /** 只读：能看不能改，也不能聚焦。默认不是只读 */
  readOnly?: boolean;
  /** 标签后面的要求，例如“必填” */
  requirement?: string;
  /** 不显示标签和后面的要求，例如对话框里标题已经说明了要填什么 */
  hideLabel?: boolean;
  /** 框里最左边的图标 */
  icon?: IconComponent;
  /** 左侧放的内容，排在 icon 后面，例如区号、单位。禁用和只读时要自己变淡、自己不能点 */
  leading?: ReactNode;
  /** 右侧的文字操作，例如“获取验证码” */
  action?: {
    /** 写具体动作，例如“获取验证码” */
    label: string;
    /** 点按时调用 */
    onPress: () => void;
    /** 不能点，但文字照样看得清，例如倒计时“59 秒后重发”。默认能点 */
    disabled?: boolean;
  };
  /** 最外层，用来排布 */
  className?: string;
  /** 改局部的样子。写了颜色的，禁用、出错时也是它；输入中的描边改不了颜色 */
  classNames?: TextFieldClassNames;
};

/** 文本框 TextField：标签固定在框上方，填写前后都不动 */
export function TextField({
  ref,
  label,
  value,
  onChangeText,
  helper,
  error,
  ok = false,
  disabled = false,
  readOnly = false,
  requirement,
  hideLabel = false,
  icon: LeadingIcon,
  leading,
  action,
  className,
  classNames = {},
  autoFocus,
  onFocus,
  onBlur,
  ...rest
}: TextFieldProps) {
  const input = useTextInput({
    ref,
    value,
    onChangeText,
    error,
    disabled,
    readOnly,
    autoFocus,
    onFocus,
    onBlur,
  });
  const iconColor = useColor(disabled ? "text-disabled" : "text-secondary");
  const okColor = useColor("success-text");
  const errorColor = useColor("error-text");
  const placeholderColor = useColor(disabled ? "text-disabled" : "text-tertiary");
  const caretColor = useColor("border-focus");

  const failed = Boolean(error);
  const note = error || helper;
  const faint = disabled && "text-dense-text-disabled";

  return (
    <View className={mergeClasses("gap-1.5", className)}>
      {!hideLabel && (
        // 点标签和点框一样开始输入
        <Pressable
          disabled={!input.editable}
          onPress={input.focus}
          className="flex-row items-center gap-1.5"
        >
          <Text
            className={mergeClasses(
              "shrink font-dense-medium text-dense-sm",
              faint || "text-dense-text-primary",
              classNames.label,
            )}
          >
            {label}
          </Text>
          {requirement && (
            <Text className={cx("text-dense-xs", faint || "text-dense-text-secondary")}>
              {requirement}
            </Text>
          )}
        </Pressable>
      )}
      <Pressable
        {...input.box}
        className={mergeClasses(
          "min-h-dense-field flex-row items-center gap-2 px-3",
          classNames.box,
        )}
      >
        {/* 描边画在单独一层，变粗时内容不会跟着动 */}
        <View
          pointerEvents="none"
          className={mergeClasses(
            "absolute inset-0 rounded-dense-control border transition-colors duration-100",
            disabled
              ? "border-dense-border-default bg-dense-bg-disabled"
              : readOnly
                ? "border-dense-border-default bg-dense-bg-sunken"
                : failed
                  ? "border-dense-error-text bg-dense-bg-surface"
                  : "border-dense-border-control bg-dense-bg-surface",
            classNames.shape,
            classNames.background,
            // 使用方在 background 里写的描边会盖住出错的颜色，出错时换回来
            failed && classNames.background && "border border-dense-error-text",
          )}
        />
        <FadeLayer
          visible={input.focused}
          className={mergeClasses(
            "rounded-dense-control border-2",
            failed ? "border-dense-error-text" : "border-dense-border-focus",
            classNames.shape,
          )}
        />
        {LeadingIcon && <LeadingIcon size={16} color={iconColor} />}
        {leading}
        <TextInput
          {...rest}
          {...input.field}
          placeholderTextColor={placeholderColor}
          selectionColor={caretColor}
          className={mergeClasses(
            "min-h-6 flex-1 p-0 text-dense-md",
            faint || "text-dense-text-primary",
            classNames.input,
          )}
        />
        {input.focused && !input.empty && input.editable ? (
          <ClearButton
            label={`清空${label}`}
            color={iconColor}
            beside={action !== undefined}
            onPress={() => onChangeText?.("")}
          />
        ) : (
          ok && !failed && <CheckIcon size={16} color={okColor} />
        )}
        {action && <FieldAction {...action} fieldDisabled={disabled} />}
      </Pressable>
      {note && (
        <View className="flex-row gap-1">
          {failed && (
            <View className="pt-px">
              <CircleAlertIcon size={16} color={errorColor} />
            </View>
          )}
          <Text
            className={mergeClasses(
              "flex-1 text-dense-xs",
              faint || (failed ? "text-dense-error-text" : "text-dense-text-secondary"),
              classNames.note,
            )}
          >
            {note}
          </Text>
        </View>
      )}
    </View>
  );
}

type ClearButtonProps = {
  /** 按钮的名字，只描述用途，画面上不显示 */
  label: string;
  /** 图标的颜色 */
  color: string;
  /** 右边还有文字操作：往右少补一些，不和它重叠 */
  beside: boolean;
  /** 点按时清空文字 */
  onPress: () => void;
};

function ClearButton({ color, beside, onPress }: ClearButtonProps) {
  const button = usePressable({ onPress });
  return (
    <Pressable
      {...button.props}
      hitSlop={{ top: 16, bottom: 16, left: 16, right: beside ? 4 : 16 }}
    >
      {({ pressed }) => (
        <View
          className={cx("transition-opacity duration-100", pressed ? "opacity-60" : "opacity-100")}
        >
          <CloseIcon size={16} color={color} />
        </View>
      )}
    </Pressable>
  );
}

type FieldActionProps = {
  /** 操作的文字 */
  label: string;
  /** 点按时调用 */
  onPress: () => void;
  /** 只有这个操作不能点，文字照样看得清。默认能点 */
  disabled?: boolean;
  /** 整个输入框禁用了，文字跟着变淡 */
  fieldDisabled: boolean;
};

function FieldAction({ label, onPress, disabled = false, fieldDisabled }: FieldActionProps) {
  const button = usePressable({ onPress, disabled: disabled || fieldDisabled });
  return (
    <Pressable {...button.props} hitSlop={{ top: 14, bottom: 14, left: 4, right: 12 }}>
      {({ pressed }) => (
        <Text
          className={cx(
            "text-dense-sm transition-opacity duration-100",
            fieldDisabled
              ? "font-dense-medium text-dense-text-disabled"
              : disabled
                ? // 例如倒计时“59 秒后重发”，不能点但要看得清
                  "font-dense-regular text-dense-text-secondary"
                : "font-dense-medium text-dense-brand-text",
            pressed ? "opacity-60" : "opacity-100",
          )}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}
