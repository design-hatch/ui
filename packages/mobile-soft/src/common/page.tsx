import { type ComponentRef, type ReactNode, type Ref, useCallback, useRef, useState } from "react";
import { ScrollView, type ScrollViewProps, TextInput, View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomBar, type BottomBarProps } from "@/components/ui/bottom-bar";
import { useKeyboardOverlap } from "@/components/ui/keyboard";
import { PullRefresh } from "@/components/ui/pull-refresh";
import { TopBar, type TopBarProps } from "@/components/ui/top-bar";
import { useScrolled } from "@/components/ui/use-scrolled";
import { TAB_BAR_SPACE, useSides } from "@/components/ui/use-sides";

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
  const page = useRef<ComponentRef<typeof View>>(null);
  // 有操作栏时，由它让开键盘
  const keyboard = useKeyboardOverlap(page, !bottom);
  const { scrolled, onScroll } = useScrolled(bar.variant === "large" ? LARGE_TITLE : 0);

  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const attach = useCallback(
    (instance: ComponentRef<typeof ScrollView> | null) => {
      scroller.current = instance;
      if (typeof ref === "function") ref(instance);
      else if (ref) ref.current = instance;
    },
    [ref],
  );
  const inside = useRef<ComponentRef<typeof View>>(null);
  const size = useRef({ offset: 0, viewport: 0, content: 0 });
  // 下面还有内容，操作栏才有上边缘的影子
  const [covering, setCovering] = useState(false);
  const measure = (next: Partial<typeof size.current>) => {
    Object.assign(size.current, next);
    const { offset, viewport, content } = size.current;
    setCovering(content - offset > viewport + 1);
  };

  /** 正在填的那一项整个露出来，已经看得到就不动。一项太高时只管输入框 */
  const reveal = () => {
    const content = inside.current;
    const input = TextInput.State.currentlyFocusedInput();
    if (!content || !input) return;
    let item: typeof input.parentElement = input;
    while (item.parentElement !== content) {
      // 不在这一页里，例如在弹层里
      if (!item.parentElement) return;
      item = item.parentElement;
    }
    const { offset, viewport } = size.current;
    const start = content.getBoundingClientRect().y;
    const whole = item.getBoundingClientRect();
    const fits = whole.height + GAP + 8 <= viewport;
    const { y, height } = fits ? whole : input.getBoundingClientRect();
    const top = y - start;
    const next = Math.min(
      Math.max(offset, top + height + (fits ? GAP : REVEAL) - viewport),
      Math.max(0, top - 8),
    );
    if (next !== offset) scroller.current?.scrollTo({ y: next });
  };

  const scroll: Omit<ScrollViewProps, "ref"> = {
    innerViewRef: inside,
    keyboardDismissMode: "on-drag",
    keyboardShouldPersistTaps: "handled",
    // 键盘弹出时这一块是慢慢变矮的，iOS 会按还没变矮的高度截住，滚不到位
    scrollToOverflowEnabled: true,
    onScroll: (event) => {
      onScroll(event);
      measure({ offset: event.nativeEvent.contentOffset.y });
    },
    onLayout: ({ nativeEvent }) => {
      measure({ viewport: nativeEvent.layout.height });
      reveal();
    },
    // 多行文本越写越高，跟着往上滚
    onContentSizeChange: (_width, content) => {
      measure({ content });
      reveal();
    },
    // 键盘开着时换到另一项
    onFocus: reveal,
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
    <View ref={page} className="flex-1 bg-ui-bg-page" style={{ paddingBottom: keyboard }}>
      <TopBar {...bar} scrolled={scrolled} />
      {onRefresh ? (
        <PullRefresh {...scroll} ref={attach} onRefresh={onRefresh}>
          {children}
        </PullRefresh>
      ) : (
        <ScrollView {...scroll} ref={attach} className="flex-1">
          {children}
        </ScrollView>
      )}
      {bottom && <BottomBar {...bottom} covering={covering} />}
    </View>
  );
}
