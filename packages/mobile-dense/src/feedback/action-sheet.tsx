import { useMenuChoice } from "@ui/base-native/menu-choice";
import { usePressable } from "@ui/base-native/pressable";
import { Fragment } from "react";
import { Pressable, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";
import { Button } from "../basic/button";
import { Divider } from "../basic/divider";
import { cx, type IconComponent, useColor } from "../common/lib";
import { PressLayer } from "../common/press-layer";
import { Sheet } from "../common/sheet";
import { Text } from "../common/text";

export type ActionSheetItemProps = {
  /** 这个操作叫什么，写具体动作，例如“保存图片” */
  label: string;
  /** 在操作菜单里，等菜单收起以后才调用，可以接着弹对话框、系统的相册或分享面板 */
  onPress: () => void;
  /** 文字前面的图标，颜色和文字一致 */
  icon?: IconComponent;
  /** 删除这类危险操作，用红色，放在最后一项 */
  danger?: boolean;
  /** 禁用：变灰，不能点。默认不禁用 */
  disabled?: boolean;
};

export type ActionSheetProps = {
  /** 是不是显示，由使用方控制 */
  visible: boolean;
  /** 点取消、点遮罩、下拉、选了一项和 Android 返回键都会调用 */
  onClose: () => void;
  /** 对着哪个内容操作，例如文件名 */
  title?: string;
  /** 标题下面的一行说明，有标题时才显示 */
  message?: string;
  /** 能做的操作，从上往下排 */
  items: ActionSheetItemProps[];
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/**
 * 操作菜单 ActionSheet：列出对当前内容能做的操作，选了一项就收起。整块都能往下拖着关，选项很多时在里面滚动。
 * 只放操作；要从几项里选一个时，用底部弹层放 ListItem
 */
export function ActionSheet({ visible, onClose, title, message, items, testID }: ActionSheetProps) {
  const { choose, onClosed } = useMenuChoice({ visible, onClose });

  return (
    <Sheet visible={visible} onClose={onClose} onClosed={onClosed} testID={testID}>
      {(pan, list) => (
        <GestureDetector gesture={pan}>
          {/* 上沿的描边算在最上面那一行的高度里 */}
          <View collapsable={false} className="-mt-px shrink">
            {title !== undefined && (
              <>
                <View
                  className={cx(
                    "justify-center px-4 py-2",
                    message === undefined ? "min-h-12" : "min-h-15",
                  )}
                >
                  <Text className="font-dense-semibold text-dense-lg text-dense-text-primary">
                    {title}
                  </Text>
                  {message !== undefined && (
                    <Text className="text-dense-xs text-dense-text-secondary">{message}</Text>
                  )}
                </View>
                <Divider />
              </>
            )}
            <GestureDetector gesture={list.gesture}>
              <Animated.ScrollView {...list.scroll} style={{ flexGrow: 0, flexShrink: 1 }}>
                {items.map((item, index) => (
                  <Fragment key={item.label}>
                    {index > 0 && <Divider />}
                    <ActionSheetItem {...item} onPress={() => choose(item.onPress)} />
                  </Fragment>
                ))}
              </Animated.ScrollView>
            </GestureDetector>
            <Divider />
            <View className="px-4 py-3">
              <Button variant="secondary" label="取消" onPress={onClose} />
            </View>
          </View>
        </GestureDetector>
      )}
    </Sheet>
  );
}

/** 操作菜单里的一项 ActionSheetItem */
export function ActionSheetItem({
  label,
  onPress,
  icon: Icon,
  danger = false,
  disabled = false,
}: ActionSheetItemProps) {
  const iconColor = useColor(disabled ? "text-disabled" : danger ? "error-text" : "text-secondary");
  const item = usePressable({ onPress, disabled });
  return (
    <Pressable {...item.props}>
      {({ pressed }) => (
        <View className="min-h-dense-row flex-row items-center gap-3 px-4 py-2">
          <PressLayer pressed={pressed} />
          {Icon && <Icon size={20} color={iconColor} />}
          <Text
            className={cx(
              "flex-1 font-dense-medium text-dense-md",
              disabled
                ? "text-dense-text-disabled"
                : danger
                  ? "text-dense-error-text"
                  : "text-dense-text-primary",
            )}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
