import { PageBars } from "@ui/base-native/page-bars";
import { usePageScroll } from "@ui/base-native/page-scroll";
import type { ComponentRef, ReactNode, Ref } from "react";
import { ScrollView, View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PullRefresh } from "../list/pull-refresh";
import { TAB_BAR_SPACE, useSides } from "./use-sides";

/** 正在填的那一项，下边离操作栏或键盘这么远 */
const GAP = 24;
/** 只露得下输入框时，下面多露这么多：框的边、字数和一行说明 */
const REVEAL = 56;
export type PageProps = {
  /** 上面固定的一块，一般是 TopBar。它的 scrolled 不用传，页面会告诉它 */
  header: ReactNode;
  /** 下面固定的一块，一般是 BottomBar。它的 covering 不用传，页面会告诉它；传了它，键盘由它让开 */
  footer?: ReactNode;
  /**
   * 内容滚过多少才算滚到顶部栏下面，默认 0。最前面放了 LargeTitle 时传 32，
   * 大标题滚走了顶部栏才加底色
   */
  scrolledAfter?: number;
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
  /** 页面的内容，从上往下排，放不下时滚动 */
  children: ReactNode;
};

/**
 * 一整页的外壳 Page：上面固定一块，中间滚动，下面固定一块，上下两块自己放。安全区、宽屏的边距、键盘和两条栏的影子都在这里管；
 * 键盘弹出时，正在填的那一项会滚出来。内容直接放在里面，一项一块，不要整个再包一层。
 * 长列表用 FlatList，整页状态用 StateArea，封面铺到顶的页面自己拼
 */
export function Page({
  header,
  footer,
  scrolledAfter = 0,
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
    avoidKeyboard: !footer,
    scrolledAfter,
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
      paddingBottom: footer ? GAP : insets.bottom + (tabs ? TAB_BAR_SPACE : 16),
      ...contentStyle,
    },
  };

  return (
    <View ref={page} className="flex-1 bg-soft-bg-page" style={{ paddingBottom: keyboard }}>
      <PageBars scrolled={scrolled}>{header}</PageBars>
      {onRefresh ? (
        <PullRefresh {...area} onRefresh={onRefresh}>
          {children}
        </PullRefresh>
      ) : (
        <ScrollView {...area} className="flex-1">
          {children}
        </ScrollView>
      )}
      {footer && <PageBars covering={covering}>{footer}</PageBars>}
    </View>
  );
}
