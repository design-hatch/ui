import { View } from "react-native";
import {
  FieldLabel,
  FieldNote,
  FieldOutline,
  type FieldCommonProps,
  FieldRequirement,
  FieldSurface,
  type InputProps,
} from "../parts/field-box";
import { isLabelCollapsed } from "../parts/label-state";
import * as Field from "@ui/base-native/text-input";
import { useDisabled, useSunken } from "../common/environment";
import { cx, useColor } from "../common/lib";
import { Text } from "../common/text";
import { Input } from "../parts/input";

/** 一行的高度 */
const LINE = 24;

export type TextAreaProps = Omit<InputProps, "maxLength" | "numberOfLines"> &
  FieldCommonProps & {
    /** 输入框里的文字，由使用方保存 */
    value: string;
    /** 文字变了就调用，参数是改完以后的全部文字 */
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
  disabled: wantsDisabled,
  requirement,
  sunken: wantsSunken,
  maxLength,
  maxLines = 6,
  className,
  placeholder,
  onFocus,
  onBlur,
  autoFocus,
  ...rest
}: TextAreaProps) {
  const disabled = useDisabled(wantsDisabled);
  const sunken = useSunken(wantsSunken);
  // 凹陷底色上的占位文字深一档，不然对比度不到 4.5
  const placeholderColor = useColor(
    disabled ? "text-disabled" : sunken ? "text-secondary" : "text-tertiary",
  );
  const caretColor = useColor("border-focus");

  return (
    <Field.Root
      value={value}
      onChangeText={onChangeText}
      disabled={disabled}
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
        const state = { active: focused, error, disabled, sunken };
        return (
          <View className={cx("gap-1.5", className)}>
            <Field.Box className="min-h-32 gap-0.5 px-4 py-3">
              <FieldSurface disabled={disabled} sunken={sunken} error={Boolean(error)} />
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
              <Input
                {...rest}
                multiline
                maxLength={maxLength}
                // 一直传着，只换颜色：iOS 的多行输入框不会为后来才有的提示文字重新排版，那样看不到
                placeholder={placeholder}
                placeholderTextColor={collapsed ? "transparent" : placeholderColor}
                selectionColor={caretColor}
                textAlignVertical="top"
                style={{ maxHeight: maxLines * LINE }}
                className={cx(
                  // iOS 的多行输入框把字压在行的底部，整体上移 2 才和设计稿一样高
                  "min-h-16 grow p-0 text-ui-lg ios:-top-0.5",
                  disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
                )}
              />
              {maxLength !== undefined && (
                <Text
                  className={cx(
                    "text-right text-ui-xs",
                    disabled
                      ? "text-ui-text-disabled"
                      : error
                        ? "text-ui-error-text"
                        : sunken
                          ? "text-ui-text-secondary"
                          : "text-ui-text-tertiary",
                  )}
                >
                  {value.length}/{maxLength}
                </Text>
              )}
              <FieldOutline active={focused} error={Boolean(error)} />
            </Field.Box>
            <FieldNote helper={helper} error={error} disabled={disabled} />
          </View>
        );
      }}
    </Field.Root>
  );
}
