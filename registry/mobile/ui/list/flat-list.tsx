import { type Ref, useCallback, useEffect, useMemo, useRef } from "react";
import {
  SectionList,
  type SectionListProps,
  type SectionListRenderItem,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native";
import { Divider, type DividerInset } from "@/components/ui/divider";
import { cx } from "@/components/ui/lib";
import { LoadMore, type LoadMoreStatus } from "@/components/ui/load-more";
import { closeOpenRow } from "@/components/ui/parts/open-row";
import { PullRefresh } from "@/components/ui/pull-refresh";
import { Text } from "@/components/ui/text";
import { useSides } from "@/components/ui/use-sides";

/** 标题行的高度。固定下来，不让字撑开：一行字实际是 19.67，几十组加起来就跳不准了 */
const TITLE_HEIGHT = 40;
const DIVIDER_HEIGHT = 1;

export type FlatListSection<Item> = {
  /** 组标题，例如“今天”、字母。不传就不显示 */
  title?: string;
  /** 这一组的条目 */
  data: readonly Item[];
};

/** 组件接管了的 SectionList 属性，不让使用方传；renderItem、onRefresh 在下面另外声明 */
type TakenOver =
  | "sections"
  | "renderItem"
  | "renderSectionHeader"
  | "stickySectionHeadersEnabled"
  | "ItemSeparatorComponent"
  | "refreshing"
  | "onRefresh"
  | "refreshControl"
  | "onEndReached";

/** data 和 sections 传一个 */
type Source<Item> =
  | {
      /** 不分组时的全部条目 */
      data: readonly Item[];
      /** 传了 data 就不能传 */
      sections?: undefined;
    }
  | {
      /** 按时间或字母分组，组和组连着 */
      sections: readonly FlatListSection<Item>[];
      /** 传了 sections 就不能传 */
      data?: undefined;
    };

type OwnProps<Item> = {
  /** 一般是 ListItem 或 PhotoItem，左滑操作、长按菜单包在它们外面 */
  renderItem: SectionListRenderItem<Item, FlatListSection<Item>>;
  /** 条目之间的分割线从哪里开始 */
  divider?: DividerInset;
  /** 传了才有下拉刷新，返回值见 PullRefresh */
  onRefresh?: () => Promise<unknown>;
  /** 一打开就刷新一次，和 onRefresh 一起用 */
  defaultRefreshing?: boolean;
  /** 传了才有上拉加载，显示在最后一条下面 */
  loadMore?: LoadMoreStatus;
  /** 离底部还有一屏时调用，loadMore 是 idle 才会；失败后点“重试”也调用它 */
  onLoadMore?: () => void;
  /** 组标题滚到最上面时停住，配合索引条用 */
  stickyTitles?: boolean;
  /** 每一条的高度都相同时传，例如单行的 ListItem 是 56。跳到很远的一组要靠它，不传跳不过去 */
  itemHeight?: number;
  /** 拿到里面的 SectionList，用来滚动到某一组、某一条 */
  ref?: Ref<SectionList<Item, FlatListSection<Item>>>;
  /** 只用来排布 */
  className?: string;
};

export type FlatListProps<Item> = Omit<SectionListProps<Item, FlatListSection<Item>>, TakenOver> &
  Source<Item> &
  OwnProps<Item>;

/**
 * 通栏列表 FlatList：左右铺满屏幕，条目很多或者会继续加载时用，整屏底色换成 bg-ui-bg-surface。宽屏上条目最宽 560，居中。
 * 条目固定的几条用 ListGroup。自己会滚动，要放在有固定高度的地方，不要放进 ScrollView
 */
export function FlatList<Item>({
  data,
  sections,
  divider = "inset",
  onRefresh,
  defaultRefreshing,
  loadMore,
  onLoadMore,
  stickyTitles = false,
  itemHeight,
  onScrollBeginDrag,
  contentContainerStyle,
  className,
  ...props
}: FlatListProps<Item>) {
  // 有一组就不算空，哪怕组里没有条目。一条都没有时不传组，ListEmptyComponent 才会显示
  const groups = useMemo(() => {
    const all = sections ?? [{ data }];
    return all.some((group) => group.data.length > 0) ? all : [];
  }, [sections, data]);
  const getItemLayout = useItemLayout(groups, itemHeight);
  const sidePadding = useSidePadding(contentContainerStyle);
  const onEndReached = useEndReached(loadMore, onLoadMore);
  const Separator = useCallback(() => <Divider inset={divider} />, [divider]);

  return (
    // 点在展开的左滑操作以外，把它收回
    <View onTouchStart={closeOpenRow} className={cx("flex-1 bg-ui-bg-surface", className)}>
      <SectionList<Item, FlatListSection<Item>>
        // props 前面的是默认值，使用方可以换掉；后面的由组件决定
        getItemLayout={getItemLayout}
        onEndReachedThreshold={1}
        ListFooterComponent={loadMore && <LoadMore status={loadMore} onRetry={onLoadMore} />}
        {...props}
        contentContainerStyle={[contentContainerStyle, sidePadding]}
        sections={groups}
        renderSectionHeader={({ section: { title } }) =>
          title === undefined ? null : <SectionTitle title={title} />
        }
        stickySectionHeadersEnabled={stickyTitles}
        ItemSeparatorComponent={Separator}
        onEndReached={onEndReached}
        onScrollBeginDrag={(event) => {
          closeOpenRow();
          onScrollBeginDrag?.(event);
        }}
        renderScrollComponent={
          onRefresh &&
          ((scroll) => (
            <PullRefresh {...scroll} onRefresh={onRefresh} defaultRefreshing={defaultRefreshing} />
          ))
        }
      />
    </View>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <View style={{ height: TITLE_HEIGHT }} className="justify-end bg-ui-bg-surface px-4 pb-1">
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        className="text-ui-sm font-medium text-ui-text-secondary"
      >
        {title}
      </Text>
    </View>
  );
}

/** 左右边距：宽屏居中、避开安全区要让出的，加上使用方自己写的，例如右边给索引条留的。使用方的只认数字 */
function useSidePadding(style: StyleProp<ViewStyle>) {
  const sides = useSides();
  const own = StyleSheet.flatten(style);
  const toNumber = (padding: unknown) => (typeof padding === "number" ? padding : 0);
  return {
    paddingLeft: sides.paddingLeft + toNumber(own?.paddingLeft),
    paddingRight: sides.paddingRight + toNumber(own?.paddingRight),
  };
}

/** 快滚到底时加载下一页。同样长的内容，到底的通知只来一次，所以上一页还没加载完时先记下，加载完马上接着来 */
function useEndReached(status: LoadMoreStatus | undefined, onLoadMore: (() => void) | undefined) {
  const missed = useRef(false);
  useEffect(() => {
    if (status === "loading") return;
    if (status === "idle" && missed.current) onLoadMore?.();
    missed.current = false;
  }, [status, onLoadMore]);

  return () => {
    if (status === "idle") onLoadMore?.();
    else missed.current = status === "loading";
  };
}

/** 条目高度固定时，提前算好每一行的位置，才能直接跳到很远的一组 */
function useItemLayout(
  groups: readonly FlatListSection<unknown>[],
  itemHeight: number | undefined,
) {
  const layouts = useMemo(
    () => (itemHeight === undefined ? undefined : measure(groups, itemHeight)),
    [groups, itemHeight],
  );
  return (
    layouts && ((_: unknown, index: number) => layouts[index] ?? { length: 0, offset: 0, index })
  );
}

/** 虚拟列表把每组排成：标题、各个条目、一个空的结尾。分割线算在它上面那一条里，最后一条没有 */
function measure(groups: readonly FlatListSection<unknown>[], itemHeight: number) {
  const heights = groups.flatMap(({ title, data }) => [
    title === undefined ? 0 : TITLE_HEIGHT,
    ...data.map((_, index) => itemHeight + (index < data.length - 1 ? DIVIDER_HEIGHT : 0)),
    0,
  ]);
  let offset = 0;
  return heights.map((length, index) => {
    const layout = { length, offset, index };
    offset += length;
    return layout;
  });
}
