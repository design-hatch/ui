import { type ComponentRef, type Ref, useImperativeHandle, useRef, useState } from "react";
import { Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FieldOutline, type InputProps } from "@/components/ui/field";
import { ArrowUpIcon, PlusIcon } from "@/components/ui/icons";
import { useAutoFocus, useKeyboardOverlap } from "@/components/ui/keyboard";
import { cx, type IconComponent, useColor } from "@/components/ui/lib";
import { PressLayer } from "@/components/ui/press-layer";
import { TextInput } from "@/components/ui/text";
import { useSides } from "@/components/ui/use-sides";

/** 一行的高度 */
const LINE = 24;

export type MessageInputProps = InputProps & {
  value: string;
  onChangeText: (value: string) => void;
  /** 点“发送”。清空文字由使用方负责；键盘不会收起，可以接着写 */
  onSend: () => void;
  /** 传了左边才有“添加”，一般用来打开 ActionSheet，选图片或文件。写评论时不传 */
  onAdd?: () => void;
  /** 不能再发消息，例如会话已结束。原因写在 placeholder 里 */
  disabled?: boolean;
  /** 有内容从它下面滚过时打开，例如往上翻看历史消息：加上边缘的影子 */
  covering?: boolean;
  /** 弹出键盘时停在键盘上面。外面已经让开了键盘就关掉 */
  avoidKeyboard?: boolean;
  /** 用来聚焦，例如点“回复”时弹出键盘 */
  ref?: Ref<ComponentRef<typeof TextInput>>;
  /** 只用来排布。盖在内容上面：absolute inset-x-0 bottom-0 */
  className?: string;
};

/** 消息输入栏 MessageInput：固定在聊天页、评论页的底部，最多长到 5 行。自己让出底部安全区 */
export function MessageInput({
  value,
  onChangeText,
  onSend,
  onAdd,
  disabled = false,
  covering = false,
  avoidKeyboard = true,
  placeholder = "输入消息",
  ref,
  className,
  testID,
  onFocus,
  onBlur,
  autoFocus: wantsFocus,
  ...input
}: MessageInputProps) {
  const bar = useRef<ComponentRef<typeof View>>(null);
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  useImperativeHandle(ref, () => field.current!);
  const autoFocus = useAutoFocus(field, wantsFocus);
  const [focused, setFocused] = useState(false);
  const insets = useSafeAreaInsets();
  const sides = useSides();
  const keyboard = useKeyboardOverlap(bar, avoidKeyboard);
  const placeholderColor = useColor(disabled ? "text-disabled" : "text-tertiary");
  const caretColor = useColor("border-focus");

  return (
    <View
      ref={bar}
      // 停在键盘上面时紧贴着它；没有底部安全区的机型，输入区下面至少留 16
      style={{ ...sides, paddingBottom: keyboard > 0 ? keyboard : Math.max(insets.bottom, 12) }}
      className={cx(
        "bg-ui-bg-page",
        // 影子朝上，主题里没有朝上的，只取它的颜色和模糊
        covering ? "shadow-[0_0_10px_var(--ui-shadow-sm-color)]" : "shadow-none",
        className,
      )}
    >
      <View className="px-4 pb-1 pt-2">
        <Pressable
          accessible={false}
          disabled={disabled}
          onPress={() => field.current?.focus()}
          className={cx(
            "min-h-12 flex-row items-end gap-1 rounded-ui-3xl p-1",
            disabled ? "bg-ui-bg-disabled shadow-none" : "bg-ui-bg-raised shadow-ui-sm",
          )}
        >
          {onAdd && (
            <RoundButton icon={PlusIcon} label="添加" disabled={disabled} onPress={onAdd} />
          )}
          <View className="min-h-10 flex-1 justify-center px-2 py-2">
            <TextInput
              // 没写字时，iOS 的多行输入框会自己接着念占位文字，再传就念两遍
              accessibilityLabel={Platform.OS === "ios" && value === "" ? undefined : placeholder}
              {...input}
              ref={field}
              autoFocus={autoFocus}
              testID={testID}
              multiline
              accessibilityState={{ disabled }}
              editable={!disabled}
              value={value}
              onChangeText={onChangeText}
              placeholder={placeholder}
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
              style={{ maxHeight: 5 * LINE }}
              className={cx(
                // iOS 的多行输入框把字压在行的底部，整体上移 2 才和设计稿一样高
                "min-h-6 p-0 text-ui-lg ios:-top-0.5",
                disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
              )}
            />
          </View>
          <RoundButton
            primary
            icon={ArrowUpIcon}
            label="发送"
            disabled={disabled || value.trim() === ""}
            onPress={onSend}
          />
          <FieldOutline active={focused} className="rounded-ui-3xl" />
        </Pressable>
      </View>
    </View>
  );
}

/** 输入区里的圆按钮，边长 40。图标按钮只有 48 和 32 两档 */
function RoundButton({
  icon: Icon,
  label,
  primary = false,
  disabled,
  onPress,
}: {
  icon: IconComponent;
  label: string;
  /** 实心品牌色 */
  primary?: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const color = useColor(
    disabled ? "text-disabled" : primary ? "brand-on-solid" : "text-secondary",
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      // 点按区域扩大到 48
      hitSlop={4}
      onPress={onPress}
    >
      {({ pressed }) => (
        <View
          // 没有底色的 View 在 Android 上会被省掉，后来变成有底色的样式时圆角会丢
          collapsable={false}
          className={cx(
            "h-10 w-10 items-center justify-center rounded-ui-full transition-colors duration-100",
            primary &&
              (disabled
                ? "bg-ui-bg-disabled"
                : pressed
                  ? "bg-ui-brand-solid-pressed"
                  : "bg-ui-brand-solid"),
          )}
        >
          {!primary && <PressLayer pressed={pressed} className="rounded-ui-full" />}
          <Icon size={24} color={color} />
        </View>
      )}
    </Pressable>
  );
}
