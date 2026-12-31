import { usePageScroll } from "@ui/base-native/page-scroll";
import type { ComponentRef, ReactNode, Ref } from "react";
import { ScrollView, View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomBar, type BottomBarProps } from "../navigation/bottom-bar";
import { PullRefresh } from "../list/pull-refresh";
import { TopBar, type TopBarProps } from "../navigation/top-bar";
import { TAB_BAR_SPACE, useSides } from "./use-sides";

/** 正在填的那一项，下边离操作栏或键盘这么远 */
const GAP = 24;
/** 只露得下输入框时，下面多露这么多：框的边、字数和一行说明 */
const REVEAL = 56;
/** 大标题滚过这么多就看不见了 */
const LARGE_TITLE = 32;

export type PageProps = {
  /** 顶部栏，和 TopBar 一样写，scrolled 由页面管。一起固定的步骤条、标签页写在它的 children 里 */
  bar: TopBarProps;
  /** 底部操作栏，和 BottomBar 一样写，covering 由页面管 */
  bottom?: BottomBarProps;
  /** 块和块之间隔开多少 */
  gap?: number;
  /** 一级页面，下面有悬浮的标签栏 */
  tabs?: boolean;
  /** 传了才能下拉刷新，写法见 PullRefresh */
  onRefresh?: () => Promise<unknown>;
  /** 内容四周的留白要和默认不一样时用，例如 { paddingTop: 8 } */
  contentStyle?: ViewStyle;
  /** 从外面滚动，例如再点一次标签回到顶部 */
  ref?: Ref<ComponentRef<typeof ScrollView>>;
  children: ReactNode;
};

/**
 * 一整页的外壳 Page：上面顶部栏，中间滚动，下面操作栏。安全区、宽屏的边距、键盘和两条栏的影子都在这里管；
 * 键盘弹出时，正在填的那一项会滚出来。内容直接放在里面，一项一块，不要整个再包一层。
 * 长列表用 FlatList，整页状态用 StateArea，封面铺到顶的页面自己拼
 */
export function Page({
  bar,
  bottom,
  gap = 24,
  tabs = false,
  onRefresh,
  contentStyle,
  ref,
  children,
}: PageProps) {
  const insets = useSafeAreaInsets();
  const sides = useSides(16);
  const { page, keyboard, scrolled, covering, attach, scroll } = usePageScroll({
    ref,
    // 有操作栏时，由它让开键盘
    avoidKeyboard: !bottom,
    scrolledAfter: bar.variant === "large" ? LARGE_TITLE : 0,
    clearance: GAP,
    inputClearance: REVEAL,
  });
  const area = {
    ...scroll,
    ref: attach,
    contentContainerStyle: {
      // 内容少时也占满，页尾才贴得到底
      flexGrow: 1,
      gap,
      ...sides,
      paddingTop: 12,
      paddingBottom: bottom ? GAP : insets.bottom + (tabs ? TAB_BAR_SPACE : 16),
      ...contentStyle,
    },
  };

  return (
    <View ref={page} className="flex-1 bg-soft-bg-page" style={{ paddingBottom: keyboard }}>
      <TopBar {...bar} scrolled={scrolled} />
      {onRefresh ? (
        <PullRefresh {...area} onRefresh={onRefresh}>
          {children}
        </PullRefresh>
      ) : (
        <ScrollView {...area} className="flex-1">
          {children}
        </ScrollView>
      )}
      {bottom && <BottomBar {...bottom} covering={covering} />}
    </View>
  );
}
