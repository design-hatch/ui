import { cx, type IconComponent } from "@ui/mobile-soft/lib";
import { OptionRow } from "@ui/mobile-soft/option-row";
import { Text } from "@ui/mobile-soft/text";

// 这个应用里抽屉的一个入口：图标、名字，右边可以带数量。用组件库的选项行 OptionRow 拼的，放进 Drawer

export type DrawerEntryProps = {
  label: string;
  icon: IconComponent;
  /** 右边的数量，例如未读条数 */
  count?: number;
  /** 当前所在的页面 */
  selected?: boolean;
  /** 抽屉不会替它收起，要收起的在这里自己调 Drawer 的 onClose */
  onPress: () => void;
};

/** 抽屉里的一个入口 DrawerEntry */
export function DrawerEntry({ label, icon, count, selected = false, onPress }: DrawerEntryProps) {
  return (
    <OptionRow
      icon={icon}
      selected={selected}
      // 抽屉的面板左右已经留了 16，行里再留 12
      classNames={{ box: "px-3" }}
      trailing={
        count !== undefined && (
          <Text
            className={cx(
              "text-soft-sm",
              selected ? "text-soft-brand-text" : "text-soft-text-secondary",
            )}
          >
            {count}
          </Text>
        )
      }
      onPress={onPress}
    >
      {label}
    </OptionRow>
  );
}
