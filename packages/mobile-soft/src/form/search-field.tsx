import { Pressable, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { FieldOutline, FieldSurface, type InputProps } from "../parts/field-box";
import { CircleXIcon, SearchIcon } from "../common/icons";
import { usePressable } from "@ui/base-native/pressable";
import { useSearchField } from "@ui/base-native/search-field";
import { useSunken } from "../common/environment";
import { cx, useColor } from "../common/lib";
import { usePresence } from "../common/motion";
import { Text, TextInput } from "../common/text";

/** 按键盘上的“搜索”时调用 onSubmitEditing */
export type SearchFieldProps = InputProps & {
  value: string;
  onChangeText?: (value: string) => void;
  /** 点“取消”时先清空文字、收起键盘，再调用它，用来退出搜索 */
  onCancel?: () => void;
  /** 旁边已经有返回时关掉，不再显示“取消” */
  cancelable?: boolean;
  disabled?: boolean;
  /** 改用凹陷底色，不加影子。放在白色的顶部栏、卡片、弹层里会自己换，不用传；传了就按传的 */
  sunken?: boolean;
  className?: string;
};

/** 搜索框 SearchField：输入时右侧显示清除和取消 */
export function SearchField({
  value,
  onChangeText,
  onCancel,
  cancelable = true,
  disabled = false,
  sunken: wantsSunken,
  className,
  placeholder = "搜索",
  onFocus,
  onBlur,
  autoFocus: wantsFocus,
  accessibilityLabel,
  accessibilityHint,
  ...rest
}: SearchFieldProps) {
  const { input, clearable, cancelling, clear, cancel } = useSearchField({
    label: accessibilityLabel ?? placeholder,
    value,
    onChangeText,
    helper: accessibilityHint,
    disabled,
    autoFocus: wantsFocus,
    onFocus,
    onBlur,
    cancelable,
    onCancel,
  });
  const sunken = useSunken(wantsSunken);
  const presence = usePresence(cancelling);
  const cancelWidth = useSharedValue(0);
  const reveal = useAnimatedStyle(() => ({
    width: presence.progress.get() * cancelWidth.get(),
    opacity: presence.progress.get(),
  }));
  const iconColor = useColor(disabled ? "text-disabled" : "text-secondary");
  // 凹陷底色上的占位文字深一档，不然对比度不到 4.5
  const placeholderColor = useColor(
    disabled ? "text-disabled" : sunken ? "text-secondary" : "text-tertiary",
  );
  const caretColor = useColor("border-focus");

  return (
    <View className={cx("flex-row", className)}>
      <Pressable
        {...input.box}
        className="min-h-soft-control-lg flex-1 flex-row items-center gap-2 px-4"
      >
        <FieldSurface disabled={disabled} sunken={sunken} className="rounded-soft-full" />
        <SearchIcon size={20} color={iconColor} />
        <TextInput
          accessibilityRole="search"
          returnKeyType="search"
          autoCapitalize="none"
          {...rest}
          {...input.field}
          placeholder={placeholder}
          placeholderTextColor={placeholderColor}
          selectionColor={caretColor}
          className={cx(
            "min-h-soft-control-lg flex-1 p-0 text-soft-lg",
            disabled ? "text-soft-text-disabled" : "text-soft-text-primary",
          )}
        />
        {clearable && <ClearButton color={iconColor} onPress={clear} />}
        <FieldOutline active={input.focused} className="rounded-soft-full" />
      </Pressable>
      {presence.mounted && (
        <Animated.View style={[{ flexDirection: "row", overflow: "hidden" }, reveal]}>
          <CancelButton onWidth={(width) => cancelWidth.set(width)} onPress={cancel} />
        </Animated.View>
      )}
    </View>
  );
}

function ClearButton({ color, onPress }: { color: string; onPress: () => void }) {
  const button = usePressable({ label: "清除", onPress });
  return (
    <Pressable {...button.props}>
      <CircleXIcon size={20} color={color} />
    </Pressable>
  );
}

/** 靠左放着、宽度按自己的文字算：外面那层从 0 展开到这么宽 */
function CancelButton({
  onWidth,
  onPress,
}: {
  onWidth: (width: number) => void;
  onPress: () => void;
}) {
  const button = usePressable({ label: "取消", onPress });
  return (
    <Pressable
      {...button.props}
      onLayout={(event) => {
        button.props.onLayout?.(event);
        onWidth(event.nativeEvent.layout.width);
      }}
      // 文字加左边的留白不到 48 宽，右边补一点
      hitSlop={{ right: 4 }}
      className="absolute inset-y-0 left-0 justify-center pl-3"
    >
      {({ pressed }) => (
        <Text
          numberOfLines={1}
          className={cx(
            "text-soft-lg text-soft-brand-text transition-opacity duration-100",
            pressed ? "opacity-60" : "opacity-100",
          )}
        >
          取消
        </Text>
      )}
    </Pressable>
  );
}
