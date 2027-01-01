import { type ComponentRef, type Ref, type RefObject, useCallback, useRef, useState } from "react";
import { type ScrollView, type ScrollViewProps, TextInput, type View } from "react-native";
import { useKeyboardOverlap } from "@ui/base-native/keyboard";
import { useScrolled } from "@ui/base-native/scrolled";

type Scroller = ComponentRef<typeof ScrollView>;

export type PageScrollOptions = {
  /** 使用方要从外面滚动时传的 ref，例如再点一次标签回到顶部 */
  ref?: Ref<Scroller>;
  /** 页面自己让开键盘。底部有固定的操作栏时关掉，由那条栏让开 */
  avoidKeyboard: boolean;
  /** 滚过多少，顶部栏才换样子 */
  scrolledAfter: number;
  /** 正在填的那一项，下边离操作栏或键盘多远 */
  clearance: number;
  /** 一项太高、只露得下输入框时，输入框下面多露多少 */
  inputClearance: number;
};

export type PageScroll = {
  /** 写在整页最外层的 View 上，按它算键盘盖住多少 */
  page: RefObject<ComponentRef<typeof View> | null>;
  /** 键盘盖住整页多高，写成最外层的 paddingBottom */
  keyboard: number;
  /** 内容滚过 scrolledAfter 没有 */
  scrolled: boolean;
  /** 下面还有内容被底部的栏盖着 */
  covering: boolean;
  /** 写在滚动区的 ref 上 */
  attach: (instance: Scroller | null) => void;
  /** 展开到滚动区上。内容要一项一块直接放在里面，不要整个再包一层 */
  scroll: Omit<ScrollViewProps, "ref">;
};

/** 离顶边留一点，上一项的边露得出来 */
const TOP_GAP = 8;

/**
 * 上面一条栏、中间滚动、下面一条栏的页面怎么滚：键盘弹出时，正在填的那一项会滚出来；
 * 两条栏要不要画影子也在这里算。规格见 docs/mobile/behavior.md
 */
export function usePageScroll({
  ref,
  avoidKeyboard,
  scrolledAfter,
  clearance,
  inputClearance,
}: PageScrollOptions): PageScroll {
  const page = useRef<ComponentRef<typeof View>>(null);
  const keyboard = useKeyboardOverlap(page, avoidKeyboard);
  const { scrolled, onScroll } = useScrolled(scrolledAfter);

  const scroller = useRef<Scroller>(null);
  const attach = useCallback(
    (instance: Scroller | null) => {
      scroller.current = instance;
      if (typeof ref === "function") ref(instance);
      else if (ref) ref.current = instance;
    },
    [ref],
  );
  const inside = useRef<ComponentRef<typeof View>>(null);
  const size = useRef({ offset: 0, viewport: 0, content: 0 });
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
    const fits = whole.height + clearance + TOP_GAP <= viewport;
    const { y, height } = fits ? whole : input.getBoundingClientRect();
    const top = y - start;
    const next = Math.min(
      Math.max(offset, top + height + (fits ? clearance : inputClearance) - viewport),
      Math.max(0, top - TOP_GAP),
    );
    if (next !== offset) scroller.current?.scrollTo({ y: next });
  };

  return {
    page,
    keyboard,
    scrolled,
    covering,
    attach,
    scroll: {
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
    },
  };
}
