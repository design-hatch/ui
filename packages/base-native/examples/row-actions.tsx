import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { usePressable } from "@ui/base-native/pressable";
import { RowActions, useRowActions } from "@ui/base-native/row-actions";

// 用法示例，只做类型检查，不打进包。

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
  const { props, view } = usePressable({ onPress, row: true });
  if (!onPress) {
    return (
      <View accessible {...view} {...actions}>
        <Text>{title}</Text>
      </View>
    );
  }
  return (
    <Pressable {...props} {...actions}>
      <Text>{title}</Text>
    </Pressable>
  );
}
