import { usePressable } from "@ui/base-native/pressable";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { Environment, useDisabled } from "../common/environment";
import { FadeLayer } from "../common/fade-layer";
import { cx, type IconComponent, useColor } from "../common/lib";
import { PressLayer } from "../common/press-layer";
import { Text } from "../common/text";
import { withClasses } from "../parts/classes";

export type OptionRowClassNames = {
  /** 看得见的那一块：最小高、留白、间隔 */
  box?: string;
  /** 传文字时的字样 */
  label?: string;
};

export type OptionRowProps = {
  /** 按部位加类名，改局部的样子 */
  classNames?: OptionRowClassNames;
  /** 最前面的图标，大小 24，选中时跟着换成品牌色 */
  icon?: IconComponent;
  /** 前面放的别的内容，排在 icon 后面 */
  leading?: ReactNode;
  /** 传文字用默认的字样，选中时加粗、换成品牌色；传节点原样放 */
  children: ReactNode;
  /** 后面放的内容，例如数量、选中的勾 */
  trailing?: ReactNode;
  /** 是不是选中：文字加粗，文字和图标换成品牌色。默认不选中 */
  selected?: boolean;
  /** 不能点，文字变淡，里面的控件跟着禁用。默认不禁用 */
  disabled?: boolean;
  /** 点整行时调用 */
  onPress?: () => void;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/**
 * 选项行 OptionRow：圆角的一行，选中时铺一层品牌浅色。几行里选一行时用：抽屉里的入口、下拉面板里的单选。
 * 自己没有外边距，几行之间的间隔由外面的容器给
 */
export function OptionRow({
  icon: Icon,
  leading,
  children,
  trailing,
  selected = false,
  disabled: wantsDisabled,
  onPress,
  classNames,
  testID,
}: OptionRowProps) {
  const disabled = useDisabled(wantsDisabled);
  const highlighted = selected && !disabled;
  const iconColor = useColor(
    disabled ? "text-disabled" : selected ? "brand-text" : "text-secondary",
  );
  const row = usePressable({ onPress, disabled });
  return (
    <Pressable {...row.props} testID={testID}>
      {({ pressed }) => (
        <View
          className={withClasses(
            "min-h-soft-control-lg flex-row items-center gap-3 px-4",
            classNames?.box,
          )}
        >
          <FadeLayer visible={highlighted} className="rounded-soft-xl bg-soft-brand-muted" />
          <PressLayer pressed={pressed} className="rounded-soft-xl" />
          <Environment pressed={pressed} disabled={disabled}>
            {Icon && <Icon size={24} color={iconColor} />}
            {leading}
            {typeof children === "string" ? (
              <Text
                className={withClasses(
                  cx(
                    "flex-1 text-soft-lg",
                    highlighted && "font-soft-semibold",
                    disabled
                      ? "text-soft-text-disabled"
                      : selected
                        ? "text-soft-brand-text"
                        : "text-soft-text-primary",
                  ),
                  classNames?.label,
                )}
              >
                {children}
              </Text>
            ) : (
              children
            )}
            {trailing}
          </Environment>
        </View>
      )}
    </Pressable>
  );
}
