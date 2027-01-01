import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import * as Search from "@ui/base-native/search-field";
import { FieldOutline, FieldSurface, type InputProps } from "../parts/field-box";
import { CircleXIcon, SearchIcon } from "../common/icons";
import { useDisabled, useSunken } from "../common/environment";
import { cx, useColor } from "../common/lib";
import { usePresence } from "../common/motion";
import { Text } from "../common/text";
import { Input } from "../parts/input";

/** 按键盘上的“搜索”时调用 onSubmitEditing */
export type SearchFieldProps = InputProps & {
  /** 搜索框里的文字，由使用方保存 */
  value: string;
  /** 文字变了就调用，清空时参数是空字符串 */
  onChangeText?: (value: string) => void;
  /** 点“取消”时先清空文字、收起键盘，再调用它，用来退出搜索 */
  onCancel?: () => void;
  /** 旁边已经有返回时关掉，不再显示“取消” */
  cancelable?: boolean;
  /** 禁用：变灰，不能点。所在的容器禁用时跟着禁用，不用再传。默认不禁用 */
  disabled?: boolean;
  /** 改用凹陷底色，不加影子。放在白色的顶部栏、卡片、弹层里会自己换，不用传；传了就按传的 */
  sunken?: boolean;
  /** 只用来排布，例如 flex-1 */
  className?: string;
};

/** 搜索框 SearchField：输入时右侧显示清除和取消 */
export function SearchField({
  value,
  onChangeText,
  onCancel,
  cancelable,
  disabled: wantsDisabled,
  sunken: wantsSunken,
  className,
  placeholder = "搜索",
  onFocus,
  onBlur,
  autoFocus,
  ...rest
}: SearchFieldProps) {
  const disabled = useDisabled(wantsDisabled);
  const sunken = useSunken(wantsSunken);
  const iconColor = useColor(disabled ? "text-disabled" : "text-secondary");
  // 凹陷底色上的占位文字深一档，不然对比度不到 4.5
  const placeholderColor = useColor(
    disabled ? "text-disabled" : sunken ? "text-secondary" : "text-tertiary",
  );
  const caretColor = useColor("border-focus");

  return (
    <Search.Root
      value={value}
      onChangeText={onChangeText}
      disabled={disabled}
      autoFocus={autoFocus}
      onFocus={onFocus}
      onBlur={onBlur}
      cancelable={cancelable}
      onCancel={onCancel}
    >
      {({ focused }) => (
        <View className={cx("flex-row", className)}>
          <Search.Box className="min-h-ui-control-lg flex-1 flex-row items-center gap-2 px-4">
            <FieldSurface disabled={disabled} sunken={sunken} className="rounded-ui-full" />
            <SearchIcon size={20} color={iconColor} />
            <Input
              returnKeyType="search"
              autoCapitalize="none"
              {...rest}
              placeholder={placeholder}
              placeholderTextColor={placeholderColor}
              selectionColor={caretColor}
              className={cx(
                "min-h-ui-control-lg flex-1 p-0 text-ui-lg",
                disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
              )}
            />
            <Search.Clear>
              <CircleXIcon size={20} color={iconColor} />
            </Search.Clear>
            <FieldOutline active={focused} className="rounded-ui-full" />
          </Search.Box>
          <CancelSlot />
        </View>
      )}
    </Search.Root>
  );
}

/** “取消”靠左放着、宽度按自己的文字算，外面这层从 0 展开到这么宽 */
function CancelSlot() {
  const { cancelling } = Search.useSearch();
  const presence = usePresence(cancelling);
  const width = useSharedValue(0);
  const reveal = useAnimatedStyle(() => ({
    width: presence.progress.get() * width.get(),
    opacity: presence.progress.get(),
  }));
  if (!presence.mounted) return null;

  return (
    <Animated.View style={[{ flexDirection: "row", overflow: "hidden" }, reveal]}>
      <Search.Cancel
        onLayout={(event) => width.set(event.nativeEvent.layout.width)}
        // 文字加左边的留白不到 48 宽，右边补一点
        hitSlop={{ right: 4 }}
        className="absolute inset-y-0 left-0 justify-center pl-3"
      >
        {({ pressed }) => (
          <Text
            numberOfLines={1}
            className={cx(
              "text-ui-lg text-ui-brand-text transition-opacity duration-100",
              pressed ? "opacity-60" : "opacity-100",
            )}
          >
            取消
          </Text>
        )}
      </Search.Cancel>
    </Animated.View>
  );
}
