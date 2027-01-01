import { CheckIcon, ChevronRightIcon } from "@ui/mobile-soft/icons";
import { useColor } from "@ui/mobile-soft/lib";
import { ListRow, type ListRowProps } from "@ui/mobile-soft/list";
import { Text } from "@ui/mobile-soft/text";
import type { ReactNode } from "react";
import { View } from "react-native";

// 这个应用里前面带头像、小图、标志的列表项，用组件库的 ListRow 拼的。
// 组件库的 ListItem 只收文字和图标，要放别的就像这样自己拼一个

export type MediaItemProps = Pick<
  ListRowProps,
  "selected" | "disabled" | "onPress" | "className" | "testID"
> & {
  /** 前面放的东西，例如头像、小图。占 40 宽，居中。分割线的缩进用 68 */
  leading: ReactNode;
  title: string;
  description?: string;
  /** 右侧的文字，例如时间 */
  value?: string;
  /** 替换右侧的箭头，例如放开关；传 null 不显示 */
  trailing?: ReactNode;
};

/** 前面带一样东西的列表项：两行字，右边一段文字和箭头。自己没有底色，要放进 ListGroup 这类外框里 */
export function MediaItem({
  leading,
  title,
  description,
  value,
  selected = false,
  disabled = false,
  onPress,
  trailing,
  className,
  testID,
}: MediaItemProps) {
  return (
    <ListRow
      leading={<View className="w-10 items-center">{leading}</View>}
      trailing={
        <>
          {value !== undefined && !selected && (
            <Text tone="secondary" numberOfLines={1} className="max-w-[50%] shrink text-soft-md">
              {value}
            </Text>
          )}
          {trailing !== undefined ? (
            trailing
          ) : selected ? (
            <Check />
          ) : (
            onPress && <Chevron disabled={disabled} />
          )}
        </>
      }
      tall={description !== undefined}
      selected={selected}
      disabled={disabled}
      onPress={onPress}
      // 右侧放了开关这类控件时，标题和控件分开念，其余的整行合成一句
      readAsOne={!trailing}
      className={className}
      testID={testID}
    >
      {/* 带 tone 的文字，行禁用时自己变淡 */}
      <Text tone="primary" numberOfLines={1} className="text-soft-lg">
        {title}
      </Text>
      {description !== undefined && (
        <Text tone="secondary" numberOfLines={1} className="text-soft-sm">
          {description}
        </Text>
      )}
    </ListRow>
  );
}

function Check() {
  return <CheckIcon size={20} color={useColor("brand-text")} />;
}

function Chevron({ disabled }: { disabled: boolean }) {
  return (
    <ChevronRightIcon size={20} color={useColor(disabled ? "text-disabled" : "text-tertiary")} />
  );
}
