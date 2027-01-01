import { useMenuChoice } from "@ui/base-native/menu-choice";
import { usePressable } from "@ui/base-native/pressable";
import { createContext, type ReactNode, use } from "react";
import { Pressable, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";
import { cx, type IconComponent, useColor } from "../common/lib";
import { PressLayer } from "../common/press-layer";
import { Sheet } from "../common/sheet";
import { Text } from "../common/text";

/** 选了一项：先收起菜单，收完再做那一项的事。不在操作菜单里的项直接做 */
const ChooseContext = createContext<(action: () => void) => void>((action) => action());

export type ActionSheetProps = {
  /** 是不是显示，由使用方控制 */
  visible: boolean;
  /** 点遮罩、下拉、选了一项和 Android 返回键都会调用 */
  onClose: () => void;
  /** 最上面说明对着什么操作。传文字用默认的字样，传节点原样放 */
  title?: ReactNode;
  /** 标题下面的一行说明，有标题时才显示。传文字用默认的字样，传节点原样放 */
  message?: ReactNode;
  /** 能做的操作，放 ActionSheetItem。很多时在里面滚动 */
  children: ReactNode;
  /** 固定在最下面的，一般是一个“取消”：secondary 的 Button，点了调 onClose */
  footer?: ReactNode;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/** 操作菜单 ActionSheet：列出对当前内容能做的操作，选了一项就收起。整块都能往下拖着关，选项很多时在里面滚动 */
export function ActionSheet({
  visible,
  onClose,
  title,
  message,
  children,
  footer,
  testID,
}: ActionSheetProps) {
  const { choose, onClosed } = useMenuChoice({ visible, onClose });
  const titled = title !== undefined && title !== null && title !== false;

  return (
    <Sheet visible={visible} onClose={onClose} onClosed={onClosed} testID={testID}>
      {(pan, list) => (
        <GestureDetector gesture={pan}>
          <View collapsable={false} className="shrink pt-2">
            {titled && (
              <View className="border-b border-soft-border-default px-4 pb-3 pt-2">
                {typeof title === "string" ? (
                  <Text className="text-soft-lg font-soft-semibold text-soft-text-primary">
                    {title}
                  </Text>
                ) : (
                  title
                )}
                {typeof message === "string" ? (
                  <Text className="text-soft-sm text-soft-text-secondary">{message}</Text>
                ) : (
                  message
                )}
              </View>
            )}
            <GestureDetector gesture={list.gesture}>
              <Animated.ScrollView {...list.scroll} style={{ flexGrow: 0, flexShrink: 1 }}>
                <ChooseContext value={choose}>{children}</ChooseContext>
              </Animated.ScrollView>
            </GestureDetector>
            {footer !== undefined && footer !== null && footer !== false && (
              <View className="px-4 py-2">{footer}</View>
            )}
          </View>
        </GestureDetector>
      )}
    </Sheet>
  );
}

export type ActionSheetItemProps = {
  /** 这个操作叫什么，写具体动作，例如“保存图片” */
  label: string;
  /** 在操作菜单里，等菜单收起以后才调用，可以接着弹对话框、系统的相册或分享面板 */
  onPress: () => void;
  /** 文字前面的图标，颜色和文字一致 */
  icon?: IconComponent;
  /** 不能撤回的操作用红色，放在最后一项 */
  danger?: boolean;
  /** 禁用：变灰，不能点。默认不禁用 */
  disabled?: boolean;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/** 操作菜单里的一项 ActionSheetItem：放进 ActionSheet，点了菜单自己收起 */
export function ActionSheetItem({
  label,
  onPress,
  icon: Icon,
  danger = false,
  disabled = false,
  testID,
}: ActionSheetItemProps) {
  const choose = use(ChooseContext);
  const iconColor = useColor(disabled ? "text-disabled" : danger ? "error-text" : "text-secondary");
  const item = usePressable({ onPress: () => choose(onPress), disabled });
  return (
    <Pressable {...item.props} testID={testID}>
      {({ pressed }) => (
        <View className="min-h-soft-row flex-row items-center gap-3 px-4 py-2">
          <PressLayer pressed={pressed} />
          {Icon && <Icon size={24} color={iconColor} />}
          <Text
            className={cx(
              "flex-1 text-soft-lg",
              disabled
                ? "text-soft-text-disabled"
                : danger
                  ? "text-soft-error-text"
                  : "text-soft-text-primary",
            )}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
