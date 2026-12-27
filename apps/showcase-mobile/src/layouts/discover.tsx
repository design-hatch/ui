import { type ComponentRef, type Ref, useImperativeHandle, useRef, useState } from "react";
import {
  type ImageSourcePropType,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  View,
} from "react-native";
import { useSafeAreaFrame, useSafeAreaInsets } from "react-native-safe-area-context";
import { Card } from "@/components/ui/card";
import { SearchIcon } from "@/components/ui/icons";
import { Tabs } from "@/components/ui/tabs";
import { TopBar } from "@/components/ui/top-bar";
import { useSides } from "@/components/ui/use-sides";
import { BellIcon, BookmarkFilledIcon, BookmarkIcon } from "../sample-icons";

export type Discovery = {
  image: ImageSourcePropType;
  title: string;
  description: string;
  meta: string;
};
type DiscoverTab = "recommended" | "nearby" | "following";

const TABS: readonly { value: DiscoverTab; label: string }[] = [
  { value: "recommended", label: "推荐" },
  { value: "nearby", label: "附近" },
  { value: "following", label: "关注" },
];

/** 设计稿只画了“推荐”，另外两页的内容取自“状态_断网 · 有内容”和“详情_资料页” */
const CONTENT: Record<DiscoverTab, readonly Discovery[]> = {
  recommended: [
    {
      image: require("../../assets/photos/window-flowers.jpg"),
      title: "窗台上的小花园",
      description: "旧玻璃瓶插几枝野花，就很好看。",
      meta: "3 小时前",
    },
    {
      image: require("../../assets/photos/coffee-pastry.jpg"),
      title: "一个人的周末早餐",
      description: "一杯咖啡一块派，慢慢吃。",
      meta: "5 小时前",
    },
    {
      image: require("../../assets/photos/old-bookstore.jpg"),
      title: "雨天也能去的地方",
      description: "三家旧书店，都在地铁口旁边。",
      meta: "昨天",
    },
  ],
  nearby: [
    {
      image: require("../../assets/photos/winter-market.jpg"),
      title: "江边的冬日市集",
      description: "滨江公园南门，步行 6 分钟",
      meta: "12月26日 09:00",
    },
    {
      image: require("../../assets/photos/pottery-wheel.jpg"),
      title: "亲子陶艺体验",
      description: "社区活动中心，步行 9 分钟",
      meta: "12月26日 14:00",
    },
  ],
  following: [
    {
      image: require("../../assets/photos/riverside.jpg"),
      title: "江边走了一整天",
      description: "冷是冷，风景真好。",
      meta: "昨天 18:20",
    },
  ],
};

/** 画板上“推荐”往上滚了这么多 */
const SCROLLED = 76;

/** 设计稿“框架_带标签页”：标签页和顶部栏一起固定，左右滑动内容切换。底部标签栏由外面放 */
export function DiscoverPage({
  startScrolled = false,
  isSaved = () => false,
  onSearch,
  onNotifications,
  onOpen,
  onSave,
  ref,
}: {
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
    <View className="flex-1 bg-ui-bg-page">
      <TopBar
        variant="root"
        title="发现"
        scrolled={scrolled[tab]}
        actions={[
          { icon: SearchIcon, label: "搜索", onPress: onSearch },
          { icon: BellIcon, label: "通知", onPress: onNotifications },
        ]}
      >
        <Tabs
          items={TABS}
          value={tab}
          onValueChange={(next) => {
            setTab(next);
            pager.current?.scrollTo({ x: TABS.findIndex(({ value }) => value === next) * width });
          }}
        />
      </TopBar>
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
            items={CONTENT[value]}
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
        // 标签栏高 72，最后一条停在它上方 16
        paddingBottom: insets.bottom + 88,
      }}
    >
      {items.map((item) => (
        <Card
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
