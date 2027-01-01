import { type ComponentRef, type Ref, useImperativeHandle, useRef } from "react";
import { FlatList, type ImageSourcePropType, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Carousel } from "@ui/mobile-soft/carousel";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { ChevronRightIcon, SearchIcon } from "@ui/mobile-soft/icons";
import { LoadMore } from "@ui/mobile-soft/load-more";
import { PictureSlide } from "../components/picture-slide";
import { PhotoCard } from "../components/photo-card";
import { SectionHeader } from "@ui/mobile-soft/section-header";
import { SkeletonBlock, SkeletonGroup } from "@ui/mobile-soft/skeleton";
import { TopBar } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/base-native/scrolled";
import { TAB_BAR_SPACE, useSides } from "@ui/mobile-soft/use-sides";
import { TextButton } from "@ui/mobile-soft/text-button";
import { BellIcon } from "../sample-icons";
import { LoadFailed } from "./load-failed";
import { OfflineBanner } from "./offline-banner";

export type Banner = { image: ImageSourcePropType; label: string };

export type Post = {
  image: ImageSourcePropType;
  title: string;
  description: string;
  tag: string;
  meta: string;
};

export type HomePageProps = {
  banners: readonly Banner[];
  posts: readonly Post[];
  /** 第一次打开，内容还没到 */
  loading?: boolean;
  /** 第一次打开就没加载出来，服务那边出错。这时要传 onRetry */
  failed?: boolean;
  /** 断网了，显示的是上次的内容。这时要传 onRetry */
  offline?: boolean;
  /** 重新加载，返回 false 是又没成功 */
  onRetry?: () => Promise<boolean>;
  /** 打开时就停在最下面，对照“已滚动到底”用 */
  startAtEnd?: boolean;
  /** 正在看这一页。切走以后轮播图不再自动翻 */
  active?: boolean;
  onSearch: () => void;
  onNotifications: () => void;
  onOpenBanner: (banner: Banner) => void;
  onOpenPost: (post: Post) => void;
  onSeeAll: () => void;
  /** 再点一次标签时用它回到顶部 */
  ref?: Ref<{ scrollToTop: () => void }>;
};

const Gap = () => <View className="h-3" />;

/** 设计稿“框架”：未滚动、已滚动到底、首次加载。底部标签栏由外面放 */
export function HomePage({
  banners,
  posts,
  loading = false,
  failed = false,
  offline = false,
  onRetry = async () => false,
  startAtEnd = false,
  active = true,
  onSearch,
  onNotifications,
  onOpenBanner,
  onOpenPost,
  onSeeAll,
  ref,
}: HomePageProps) {
  const insets = useSafeAreaInsets();
  const sides = useSides();
  const { scrolled, onScroll } = useScrolled();
  const list = useRef<ComponentRef<typeof FlatList<Post>>>(null);
  useImperativeHandle(
    ref,
    () => ({ scrollToTop: () => list.current?.scrollToOffset({ offset: 0 }) }),
    [],
  );
  return (
    <View className="flex-1 bg-soft-bg-page">
      <TopBar
        size="lg"
        title="首页"
        scrolled={scrolled}
        trailing={
          <>
            <IconButton icon={SearchIcon} onPress={onSearch} />
            <IconButton icon={BellIcon} onPress={onNotifications} />
          </>
        }
      />
      {loading ? (
        <HomeSkeleton />
      ) : failed ? (
        <LoadFailed onRetry={onRetry} />
      ) : (
        <FlatList
          ref={list}
          data={posts}
          keyExtractor={(post) => post.title}
          renderItem={({ item }) => (
            <View className="px-4">
              <PhotoCard {...item} onPress={() => onOpenPost(item)} />
            </View>
          )}
          ItemSeparatorComponent={Gap}
          ListHeaderComponent={
            <>
              <OfflineBanner visible={offline} onRetry={onRetry} className="mx-4 mb-4" />
              <Carousel autoPlay={active}>
                {banners.map((banner) => (
                  <PictureSlide
                    key={banner.label}
                    image={banner.image}
                    onPress={() => onOpenBanner(banner)}
                  />
                ))}
              </Carousel>
              <View className="px-4 pb-3 pt-6">
                <SectionHeader
                  title="为你推荐"
                  trailing={
                    <TextButton
                      tone="secondary"
                      weight="regular"
                      trailingIcon={ChevronRightIcon}
                      label="全部"
                      onPress={onSeeAll}
                    />
                  }
                />
              </View>
            </>
          }
          ListFooterComponent={
            <View className="px-4 pt-3">
              <LoadMore status="end" />
            </View>
          }
          onScroll={onScroll}
          onContentSizeChange={
            startAtEnd
              ? () => list.current?.getScrollResponder()?.scrollToEnd({ animated: false })
              : undefined
          }
          contentContainerStyle={{
            ...sides,
            paddingTop: 8,
            paddingBottom: insets.bottom + TAB_BAR_SPACE,
          }}
        />
      )}
    </View>
  );
}

/** 标题和说明的宽度，长短不一才像真的内容 */
const ROWS = [
  ["w-35", "w-50"],
  ["w-[170px]", "w-45"],
  ["w-30", "w-[210px]"],
] as const;

/** 形状和真实内容一致：一张大图加一组图文 */
function HomeSkeleton() {
  return (
    <View style={useSides(16)}>
      <SkeletonGroup className="pt-2">
        <View className="gap-4">
          <SkeletonBlock className="h-40 rounded-soft-2xl" />
          <SkeletonBlock className="h-4.5 w-50 rounded-soft-sm" />
          <SkeletonBlock className="h-3.5 rounded-soft-sm" />
          <View className="gap-[25px] rounded-soft-2xl bg-soft-bg-surface p-3 shadow-soft-sm">
            {ROWS.map(([title, description]) => (
              <View key={title} className="flex-row items-center gap-3">
                <SkeletonBlock className="h-16 w-16 rounded-soft-lg" />
                <View className="flex-1 gap-2">
                  <SkeletonBlock className={`h-4 rounded-soft-sm ${title}`} />
                  <SkeletonBlock className={`h-3 rounded-soft-sm ${description}`} />
                </View>
              </View>
            ))}
          </View>
        </View>
      </SkeletonGroup>
    </View>
  );
}
