import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import type { RowActionsComponent, UseRowActions } from "../src/row-actions";

// 用法示例，只做类型检查，不打进包。3C 搬来以后把下面两行换成真的引用。
declare const RowActions: RowActionsComponent;
declare const useRowActions: UseRowActions;

/** 带手势的外壳：把左滑露出来的“已读”“删除”也交给读屏 */
export function Swipeable({
  onRead,
  onDelete,
  children,
}: {
  onRead: () => void;
  onDelete: () => void;
  children: ReactNode;
}) {
  return (
    <RowActions
      actions={[
        { name: "read", label: "已读", onPress: onRead },
        { name: "delete", label: "删除", onPress: onDelete },
      ]}
    >
      {children}
    </RowActions>
  );
}

/** 条目：两套的 ListRow 长得不一样，接操作的写法一样，展开到读屏会念的那个元素上 */
export function Row({ title, onPress }: { title: string; onPress?: () => void }) {
  const actions = useRowActions();
  if (!onPress) {
    return (
      <View accessible {...actions}>
        <Text>{title}</Text>
      </View>
    );
  }
  return (
    <Pressable accessibilityRole="button" {...actions} onPress={onPress}>
      <Text>{title}</Text>
    </Pressable>
  );
}
