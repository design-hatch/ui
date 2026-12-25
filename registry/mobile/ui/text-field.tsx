import { type ComponentProps, type ComponentRef, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { CheckIcon, CloseIcon } from "@/components/ui/icons";
import { cx, type IconComponent, useColor } from "@/components/ui/lib";
import { StatusIcon } from "@/components/ui/status-icon";
import { Text, TextInput } from "@/components/ui/text";

type InputProps = Omit<
  ComponentProps<typeof TextInput>,
  "value" | "onChangeText" | "editable" | "readOnly" | "className" | "style" | "multiline" | "ref"
>;

export type TextFieldProps = InputProps & {
  label: string;
  value: string;
  onChangeText?: (value: string) => void;
  /** 输入框下面的说明；有 error 时换成错误文字 */
  helper?: string;
  error?: string;
  /** 已通过校验，右侧显示勾 */
  ok?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  icon?: IconComponent;
  /** 没填时右侧的要求，例如“必填” */
  requirement?: string;
  /** 右侧的文字操作，例如“获取验证码” */
  action?: { label: string; onPress: () => void; disabled?: boolean };
  /** 放在白色面板或对话框里：改用凹陷底色，不加影子 */
  sunken?: boolean;
  /** 不显示标签，例如对话框里标题已经说明了要填什么；读屏仍会念出来 */
  hideLabel?: boolean;
  className?: string;
};

/** 文本框 TextField：没填时标签在中间，填写后缩到上方 */
export function TextField({
  label,
  value,
  onChangeText,
  helper,
  error,
  ok = false,
  disabled = false,
  readOnly = false,
  icon: LeadingIcon,
  requirement,
  action,
  sunken = false,
  hideLabel = false,
  className,
  placeholder,
  onFocus,
  onBlur,
  ...input
}: TextFieldProps) {
  const ref = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const editable = !disabled && !readOnly;
  const collapsed = !hideLabel && !focused && value === "";

  const iconColor = useColor(disabled ? "text-disabled" : "text-secondary");
  const successColor = useColor("success-text");
  const placeholderColor = useColor("text-tertiary");
  const caretColor = useColor("border-focus");

  const labelColor = disabled
    ? "text-ui-text-disabled"
    : error
      ? "text-ui-error-text"
      : focused
        ? "text-ui-brand-text"
        : readOnly
          ? "text-ui-text-secondary"
          : "text-ui-text-tertiary";
  const background = disabled
    ? "bg-ui-bg-disabled"
    : readOnly || sunken
      ? "bg-ui-bg-sunken"
      : "bg-ui-bg-surface shadow-ui-sm";
  const note = error ?? helper;

  return (
    <View className={cx("gap-1.5", className)}>
      <Pressable
        accessible={false}
        disabled={!editable}
        onPress={() => ref.current?.focus()}
        className={cx(
          "min-h-[60px] flex-row items-center gap-3 rounded-ui-xl px-4 py-2",
          background,
        )}
      >
        {LeadingIcon && <LeadingIcon size={20} color={iconColor} />}
        <View className="flex-1 justify-center">
          {!hideLabel && (
            <Text
              accessible={false}
              importantForAccessibility="no"
              numberOfLines={collapsed ? 1 : undefined}
              className={cx(collapsed ? "text-ui-lg" : "text-ui-xs", labelColor)}
            >
              {label}
            </Text>
          )}
          {/* 标签在中间时，输入框透明地盖在上面，点按、自动填充和读屏都照常 */}
          <TextInput
            {...input}
            ref={ref}
            accessibilityLabel={label}
            accessibilityState={{ disabled: !editable }}
            accessibilityHint={note}
            editable={editable}
            value={value}
            onChangeText={onChangeText}
            placeholder={collapsed ? undefined : placeholder}
            placeholderTextColor={placeholderColor}
            selectionColor={caretColor}
            onFocus={(event) => {
              setFocused(true);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              setFocused(false);
              onBlur?.(event);
            }}
            className={cx(
              "p-0 text-ui-lg",
              collapsed ? "absolute inset-0" : "min-h-6",
              disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
            )}
          />
        </View>
        {requirement && value === "" && !focused && (
          <Text className="text-ui-xs text-ui-text-tertiary">{requirement}</Text>
        )}
        {focused && value !== "" && editable ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`清空${label}`}
            hitSlop={14}
            onPress={() => onChangeText?.("")}
          >
            <CloseIcon size={20} color={iconColor} />
          </Pressable>
        ) : (
          ok && !error && <CheckIcon size={20} color={successColor} />
        )}
        {action && (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: disabled || action.disabled }}
            disabled={disabled || action.disabled}
            hitSlop={14}
            onPress={action.onPress}
          >
            {({ pressed }) => (
              <Text
                className={cx(
                  "text-ui-md",
                  disabled
                    ? "font-medium text-ui-text-disabled"
                    : action.disabled
                      ? "text-ui-text-secondary"
                      : "font-medium text-ui-brand-text",
                  pressed && "opacity-60",
                )}
              >
                {action.label}
              </Text>
            )}
          </Pressable>
        )}
        {/* 描边画在里面，变粗时内容不会跟着动 */}
        {(error || focused) && (
          <View
            pointerEvents="none"
            className={cx(
              "absolute inset-0 rounded-ui-xl",
              error ? "border-[1.5px] border-ui-error-text" : "border-2 border-ui-border-focus",
            )}
          />
        )}
      </Pressable>
      {note && (
        <View className="flex-row gap-1 px-1" accessibilityLiveRegion="polite">
          {error && (
            <View className="pt-0.5">
              <StatusIcon tone="error" size={16} />
            </View>
          )}
          <Text
            className={cx(
              "flex-1 text-ui-sm",
              disabled
                ? "text-ui-text-disabled"
                : error
                  ? "text-ui-error-text"
                  : "text-ui-text-secondary",
            )}
          >
            {note}
          </Text>
        </View>
      )}
    </View>
  );
}
