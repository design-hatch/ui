import { type ComponentRef, type Ref, useImperativeHandle, useRef, useState } from "react";
import {
  type ImageSourcePropType,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  View,
} from "react-native";
import { useSafeAreaFrame, useSafeAreaInsets } from "react-native-safe-area-context";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { SearchIcon } from "@ui/mobile-soft/icons";
import { Tabs } from "@ui/mobile-soft/tabs";
import { TopBar } from "@ui/mobile-soft/top-bar";
import { TAB_BAR_SPACE, useSides } from "@ui/mobile-soft/use-sides";
import { PictureCard } from "../components/picture-card";
import { BellIcon, BookmarkFilledIcon, BookmarkIcon } from "../sample-icons";

export type Discovery = {
  image: ImageSourcePropType;
  title: string;
  description: string;
  meta: string;
};
export type DiscoverTab = "recommended" | "nearby" | "following";

const TABS: readonly { value: DiscoverTab; label: string }[] = [
  { value: "recommended", label: "推荐" },
  { value: "nearby", label: "附近" },
  { value: "following", label: "关注" },
];

/** 画板上“推荐”往上滚了这么多 */
const SCROLLED = 76;

/** 设计稿“框架_带标签页”：标签页和顶部栏一起固定，左右滑动内容切换。底部标签栏由外面放 */
export function DiscoverPage({
  items,
  startScrolled = false,
  isSaved = () => false,
  onSearch,
  onNotifications,
  onOpen,
  onSave,
  ref,
}: {
  /** 每个标签页里的内容 */
  items: Record<DiscoverTab, readonly Discovery[]>;
  /** 打开时就滚过一截，对照画板用 */
  startScrolled?: boolean;
  /** 收藏过没有 */
  isSaved?: (title: string) => boolean;
  onSearch: () => void;
  onNotifications: () => void;
  onOpen: (item: Discovery) => void;
  /** 收藏，已经收藏的就取消 */
  onSave: (item: Discovery) => void;
  /** 再点一次标签时用它回到顶部 */
  ref?: Ref<{ scrollToTop: () => void }>;
}) {
  const { width } = useSafeAreaFrame();
  const pager = useRef<ComponentRef<typeof ScrollView>>(null);
  const feeds = useRef<Partial<Record<DiscoverTab, ComponentRef<typeof ScrollView> | null>>>({});
  const [tab, setTab] = useState<DiscoverTab>("recommended");
  // 只有正在看的那一页回到顶部
  useImperativeHandle(ref, () => ({ scrollToTop: () => feeds.current[tab]?.scrollTo({ y: 0 }) }), [
    tab,
  ]);
  // 每一页各滚各的，切过去时影子跟着那一页
  const [scrolled, setScrolled] = useState<Partial<Record<DiscoverTab, boolean>>>({});

  const settle = (x: number) => {
    const next = TABS[Math.round(x / width)];
    if (next) setTab(next.value);
  };
  return (
    <View className="flex-1 bg-soft-bg-page">
      <TopBar
        size="lg"
        title="发现"
        scrolled={scrolled[tab]}
        trailing={
          <>
            <IconButton icon={SearchIcon} label="搜索" onPress={onSearch} />
            <IconButton icon={BellIcon} label="通知" onPress={onNotifications} />
          </>
        }
        footer={
          <Tabs
            items={TABS}
            value={tab}
            onValueChange={(next) => {
              setTab(next);
              pager.current?.scrollTo({
                x: TABS.findIndex(({ value }) => value === next) * width,
              });
            }}
          />
        }
      />
      <ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        // 屏幕变宽变窄以后，还停在这一页
        onContentSizeChange={() =>
          pager.current?.scrollTo({
            x: TABS.findIndex(({ value }) => value === tab) * width,
            animated: false,
          })
        }
        // iOS 松手时就知道会停在哪一页，指示条马上跟过去；Android 等停下来
        onScrollEndDrag={({ nativeEvent }) =>
          nativeEvent.targetContentOffset && settle(nativeEvent.targetContentOffset.x)
        }
        onMomentumScrollEnd={({ nativeEvent }) => settle(nativeEvent.contentOffset.x)}
      >
        {TABS.map(({ value }) => (
          <Feed
            key={value}
            ref={(feed) => {
              feeds.current[value] = feed;
            }}
            items={items[value]}
            active={value === tab}
            startAt={startScrolled && value === "recommended" ? SCROLLED : undefined}
            onScroll={({ nativeEvent }) => {
              const next = nativeEvent.contentOffset.y > 0;
              setScrolled((all) => (all[value] === next ? all : { ...all, [value]: next }));
            }}
            isSaved={isSaved}
            onOpen={onOpen}
            onSave={onSave}
          />
        ))}
      </ScrollView>
    </View>
  );
}

function Feed({
  items,
  active,
  startAt,
  isSaved,
  onScroll,
  onOpen,
  onSave,
  ref,
}: {
  items: readonly Discovery[];
  active: boolean;
  startAt?: number;
  ref: Ref<ComponentRef<typeof ScrollView>>;
  isSaved: (title: string) => boolean;
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  onOpen: (item: Discovery) => void;
  onSave: (item: Discovery) => void;
}) {
  const { width } = useSafeAreaFrame();
  const insets = useSafeAreaInsets();
  const sides = useSides(16);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useImperativeHandle(ref, () => scroll.current!, []);
  return (
    <ScrollView
      ref={scroll}
      onScroll={onScroll}
      onContentSizeChange={
        startAt === undefined
          ? undefined
          : () => scroll.current?.scrollTo({ y: startAt, animated: false })
      }
      // 旁边的两页看不见，读屏也跳过
      accessibilityElementsHidden={!active}
      importantForAccessibility={active ? "auto" : "no-hide-descendants"}
      style={{ width }}
      contentContainerStyle={{
        gap: 12,
        ...sides,
        paddingTop: 8,
        paddingBottom: insets.bottom + TAB_BAR_SPACE,
      }}
    >
      {items.map((item) => (
        <PictureCard
          key={item.title}
          {...item}
          action={{
            icon: isSaved(item.title) ? BookmarkFilledIcon : BookmarkIcon,
            label: isSaved(item.title) ? "取消收藏" : "收藏",
            onPress: () => onSave(item),
          }}
          onPress={() => onOpen(item)}
        />
      ))}
    </ScrollView>
  );
}
