import type { ReactNode } from "react";
import { View } from "react-native";
import { cx } from "../common/lib";
import { Text } from "../common/text";

export type SectionHeaderProps = {
  /** 传文字用默认的字样，传节点原样放 */
  title: ReactNode;
  /**
   * 右侧放的操作，最多一个：文字的用 TextButton（tone 用 secondary，打开更多内容的带向右的箭头），
   * 只有图标的用 sm 的 IconButton
   */
  trailing?: ReactNode;
  /** 只用来排布，例如 mx-4 */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/** 区块标题 SectionHeader：放在一段内容的上面，说明这一段是什么。成组的列表用 ListGroup 的 title */
export function SectionHeader({ title, trailing, className, testID }: SectionHeaderProps) {
  return (
    <View
      testID={testID}
      className={cx("min-h-soft-control-sm flex-row items-center gap-2", className)}
    >
      {typeof title === "string" ? (
        <Text className="flex-1 text-soft-xl font-soft-semibold text-soft-text-primary">
          {title}
        </Text>
      ) : (
        <View className="flex-1">{title}</View>
      )}
      {trailing}
    </View>
  );
}
