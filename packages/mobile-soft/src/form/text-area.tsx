import { type ComponentRef, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import {
  fieldBackground,
  FieldLabel,
  FieldNote,
  FieldOutline,
  type FieldProps,
  FieldRequirement,
  type InputProps,
  isCollapsed,
} from "../parts/field";
import { useAutoFocus } from "@ui/base-native/keyboard";
import { spokenLabel } from "@ui/base-native/text-input";
import { cx, useColor } from "../common/lib";
import { Text, TextInput } from "../common/text";

/** 一行的高度 */
const LINE = 24;

export type TextAreaProps = Omit<InputProps, "maxLength" | "numberOfLines"> &
  FieldProps & {
    value: string;
    onChangeText?: (value: string) => void;
    /** 最多几个字，传了就在右下角显示字数 */
    maxLength?: number;
    /** 最多长到几行高，再多就在里面滚动 */
    maxLines?: number;
  };

/** 多行文本 TextArea：标签和字数都在框里，高度随内容增长 */
export function TextArea({
  label,
  value,
  onChangeText,
  helper,
  error,
  disabled = false,
  requirement,
  sunken,
  maxLength,
  maxLines = 6,
  className,
  placeholder,
  onFocus,
  onBlur,
  autoFocus: wantsFocus,
  ...input
}: TextAreaProps) {
  const ref = useRef<ComponentRef<typeof TextInput>>(null);
  const autoFocus = useAutoFocus(ref, wantsFocus);
  const [focused, setFocused] = useState(false);
  const state = { active: focused, error, disabled, sunken };
  const collapsed = isCollapsed({ ...state, empty: value === "", placeholder });
  const placeholderColor = useColor(disabled ? "text-disabled" : "text-tertiary");
  const caretColor = useColor("border-focus");

  return (
    <View className={cx("gap-1.5", className)}>
      <Pressable
        accessible={false}
        disabled={disabled}
        onPress={() => ref.current?.focus()}
        className={cx(
          "min-h-32 gap-0.5 rounded-soft-xl px-4 py-3",
          fieldBackground({ disabled, sunken }),
        )}
      >
        <View className="flex-row items-start gap-3">
          <View className="flex-1">
            <FieldLabel label={label} collapsed={collapsed} {...state} />
          </View>
          {requirement && collapsed && (
            // 和 24 高的大字标签上下居中
            <View className="absolute right-0 h-6 justify-center">
              <FieldRequirement sunken={sunken}>{requirement}</FieldRequirement>
            </View>
          )}
        </View>
        <TextInput
          {...input}
          ref={ref}
          autoFocus={autoFocus}
          multiline
          accessibilityLabel={spokenLabel(label, requirement)}
          accessibilityState={{ disabled }}
          accessibilityHint={error ?? helper}
          editable={!disabled}
          value={value}
          onChangeText={onChangeText}
          maxLength={maxLength}
          // 一直传着，只换颜色：iOS 的多行输入框不会为后来才有的提示文字重新排版，那样看不到
          placeholder={placeholder}
          placeholderTextColor={collapsed ? "transparent" : placeholderColor}
          selectionColor={caretColor}
          textAlignVertical="top"
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={{ maxHeight: maxLines * LINE }}
          className={cx(
            // iOS 的多行输入框把字压在行的底部，整体上移 2 才和设计稿一样高
            "min-h-16 grow p-0 text-soft-lg ios:-top-0.5",
            disabled ? "text-soft-text-disabled" : "text-soft-text-primary",
          )}
        />
        {maxLength !== undefined && (
          <Text
            accessibilityLabel={`已写 ${value.length} 个字，最多 ${maxLength} 个`}
            className={cx(
              "text-right text-soft-xs",
              disabled
                ? "text-soft-text-disabled"
                : error
                  ? "text-soft-error-text"
                  : sunken
                    ? "text-soft-text-secondary"
                    : "text-soft-text-tertiary",
            )}
          >
            {value.length}/{maxLength}
          </Text>
        )}
        <FieldOutline active={focused} error={Boolean(error)} />
      </Pressable>
      <FieldNote helper={helper} error={error} disabled={disabled} />
    </View>
  );
}
