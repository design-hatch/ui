import type { ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaFrame, useSafeAreaInsets } from "react-native-safe-area-context";
import { Pane } from "../pane";

/** 从多宽起，列表和详情并排 */
const TWO_PANES = 840;
/** 中间的分界线 */
const LINE = 1;

export const useTwoPanes = () => useSafeAreaFrame().width >= TWO_PANES;

/**
 * 列表和详情：够宽时左右各占一半，不够宽只显示列表。
 * 变宽变窄时列表不会重新挂载，滚到哪里、填了什么都还在
 */
export function TwoPane({ list, detail }: { list: ReactNode; detail: ReactNode }) {
  const { width } = useSafeAreaFrame();
  const insets = useSafeAreaInsets();
  const two = useTwoPanes();
  const half = (width - LINE) / 2;
  return (
    <View className="flex-1 flex-row">
      <View className="overflow-hidden" style={two ? { width: half } : { flex: 1 }}>
        <Pane width={two ? half : width} insets={two ? { ...insets, right: 0 } : insets}>
          {list}
        </Pane>
      </View>
      {two && (
        <>
          <View className="bg-soft-border-default" style={{ width: LINE }} />
          {/* 状态栏横跨两栏，只能用一种颜色的字，所以右边的封面图不铺到它下面 */}
          <View
            className="flex-1 overflow-hidden bg-soft-bg-page"
            style={{ paddingTop: insets.top }}
          >
            <Pane width={half} insets={{ ...insets, top: 0, left: 0 }}>
              {detail}
            </Pane>
          </View>
        </>
      )}
    </View>
  );
}
