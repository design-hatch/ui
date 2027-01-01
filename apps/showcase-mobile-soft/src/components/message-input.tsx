import {
  type ComponentProps,
  type ComponentRef,
  type Ref,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FieldOutline, FieldSurface } from "@ui/mobile-soft/field";
import { ArrowUpIcon, PlusIcon } from "@ui/mobile-soft/icons";
import { useAutoFocus, useKeyboardOverlap } from "@ui/base-native/keyboard";
import { usePressable } from "@ui/base-native/pressable";
import { cx, type IconComponent, useColor } from "@ui/mobile-soft/lib";
import { PressLayer } from "@ui/mobile-soft/press-layer";
import { TextInput } from "@ui/mobile-soft/text";
import { useSides } from "@ui/mobile-soft/use-sides";

/** 一行的高度 */
const LINE = 24;

/** 系统输入框的属性原样传下去；这里列出的由组件自己管 */
type InputProps = Omit<
  ComponentProps<typeof TextInput>,
  "value" | "onChangeText" | "editable" | "readOnly" | "className" | "style" | "multiline" | "ref"
>;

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
        "bg-soft-bg-page",
        // 影子朝上，主题里没有朝上的，只取它的颜色和模糊
        covering ? "shadow-[0_0_10px_var(--soft-shadow-sm-color)]" : "shadow-none",
        className,
      )}
    >
      <View className="px-4 pb-1 pt-2">
        <Pressable
          accessible={false}
          disabled={disabled}
          onPress={() => field.current?.focus()}
          className="min-h-soft-control-lg flex-row items-end gap-1 p-1"
        >
          <FieldSurface raised disabled={disabled} className="rounded-soft-3xl" />
          {onAdd && (
            <RoundButton icon={PlusIcon} label="添加" disabled={disabled} onPress={onAdd} />
          )}
          <View className="min-h-soft-control-md flex-1 justify-center px-2 py-2">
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
                "min-h-6 p-0 text-soft-lg ios:-top-0.5",
                disabled ? "text-soft-text-disabled" : "text-soft-text-primary",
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
          <FieldOutline active={focused} className="rounded-soft-3xl" />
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
  const button = usePressable({ label, disabled, onPress });
  return (
    <Pressable {...button.props}>
      {({ pressed }) => (
        <View
          // 没有底色的 View 在 Android 上会被省掉，后来变成有底色的样式时圆角会丢
          collapsable={false}
          className={cx(
            "h-10 w-10 items-center justify-center rounded-soft-full transition-colors duration-100",
            primary &&
              (disabled
                ? "bg-soft-bg-disabled"
                : pressed
                  ? "bg-soft-brand-solid-pressed"
                  : "bg-soft-brand-solid"),
          )}
        >
          {!primary && <PressLayer pressed={pressed} className="rounded-soft-full" />}
          <Icon size={24} color={color} />
        </View>
      )}
    </Pressable>
  );
}
