import { Text, View } from "react-native";
import * as Search from "@ui/base-native/search-field";

// 用法示例，只做类型检查，不打进包。

type SearchBarProps = {
  value: string;
  onChangeText: (value: string) => void;
  onCancel?: () => void;
};

/** 图标、描边和“取消”的动画由组件库画，这里只写结构 */
export function SearchBar({ value, onChangeText, onCancel }: SearchBarProps) {
  return (
    <Search.Root value={value} onChangeText={onChangeText} onCancel={onCancel}>
      <View style={{ flexDirection: "row" }}>
        <Search.Box style={{ flex: 1, flexDirection: "row" }}>
          <Search.Input placeholder="搜索" returnKeyType="search" />
          <Search.Clear>
            <Text>清除</Text>
          </Search.Clear>
        </Search.Box>
        <CancelSlot />
      </View>
    </Search.Root>
  );
}

/** 状态要在 Root 里面读，所以单独写成一个组件 */
function CancelSlot() {
  const { cancelling } = Search.useSearch();
  if (!cancelling) return null;
  return (
    <Search.Cancel>
      <Text>取消</Text>
    </Search.Cancel>
  );
}
