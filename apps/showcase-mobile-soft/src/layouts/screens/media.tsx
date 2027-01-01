import { Stack } from "expo-router";
import { type ComponentRef, useRef, useState } from "react";
import {
  Image,
  type ImageSourcePropType,
  PixelRatio,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { useSafeAreaFrame } from "react-native-safe-area-context";
import { useStatusBarStyle } from "@ui/mobile-soft/status-bar";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/base-native/scrolled";
import { useSides } from "@ui/mobile-soft/use-sides";
import { LONG_WAIT, wait } from "../../samples/fake-load";
import { soon } from "../../soon";
import type { Screens } from "../names";
import type { Rect } from "../photo-stage";
import { PhotoViewer, type PhotoViewerProps, type ViewerPhoto } from "../photo-viewer";

export const MEDIA: Screens<"媒体"> = {
  媒体_看图: ({ onBack }) => <Media onBack={onBack} />,
  媒体_只看画面: ({ onBack }) => (
    <Media onBack={onBack} startZoom={{ zoom: 3, x: 0.632, y: 0.5 }} />
  ),
  媒体_往下拖关闭: ({ onBack }) => <Media onBack={onBack} startDrop={{ x: 0.052, y: 0.184 }} />,
  媒体_加载原图: ({ onBack }) => <Media onBack={onBack} slow />,
  媒体_更多操作: ({ onBack }) => <Media onBack={onBack} startMore />,
};

const sample = (
  image: ImageSourcePropType,
  title: string,
  credit: string,
  liked = false,
): ViewerPhoto => ({
  id: title,
  image,
  // 画板上按 4:3 裁
  width: 1024,
  height: 768,
  title,
  credit,
  liked,
});

/** 第二张照抄设计稿，其余的设计稿没画，标题取自别的几屏 */
const PHOTOS: readonly ViewerPhoto[] = [
  sample(
    require("../../../assets/photos/winter-market.jpg"),
    "江边的冬日市集",
    "小林 · 12月20日 09:15",
  ),
  sample(
    require("../../../assets/photos/weekend-market.jpg"),
    "街角的市集",
    "小林 · 12月20日 09:42",
  ),
  sample(
    require("../../../assets/photos/coffee-pastry.jpg"),
    "一个人的周末早餐",
    "小林 · 12月20日 10:05",
  ),
  sample(
    require("../../../assets/photos/old-bookstore.jpg"),
    "雨天也能去的地方",
    "小林 · 12月20日 10:48",
  ),
  sample(
    require("../../../assets/photos/pottery-wheel.jpg"),
    "亲子陶艺体验",
    "小林 · 12月20日 14:20",
    true,
  ),
  sample(
    require("../../../assets/photos/vegetable-market.jpg"),
    "逛菜市场",
    "小林 · 12月20日 16:33",
  ),
  sample(require("../../../assets/photos/city-night.jpg"), "城市夜景", "小林 · 12月20日 19:10"),
  sample(
    require("../../../assets/photos/riverside.jpg"),
    "江边走了一整天",
    "小林 · 12月21日 08:30",
  ),
  sample(require("../../../assets/photos/hill-trail.jpg"), "周末徒步路线", "小林 · 12月21日 09:26"),
  sample(
    require("../../../assets/photos/fallen-leaves.jpg"),
    "秋天的落叶",
    "小林 · 12月21日 10:02",
  ),
  sample(require("../../../assets/photos/old-town.jpg"), "老城区散步地图", "小林 · 12月21日 15:40"),
  sample(require("../../../assets/photos/rainy-street.jpg"), "雨后的街", "小林 · 12月21日 17:18"),
];

/** 假装在下载原图：打开的那一张停在 40% 久一点，第三张头一次下载不成功，用来看重试 */
function useSampleOriginals(): PhotoViewerProps["loadOriginal"] {
  const failed = useRef(false);
  return async (photo, onProgress) => {
    const at = PHOTOS.findIndex(({ id }) => id === photo.id);
    if (at === 1) {
      onProgress(0.4);
      await wait(LONG_WAIT);
    }
    for (const ratio of at === 1 ? [0.7, 1] : [0, 0.3, 0.6, 1]) {
      onProgress(ratio);
      await wait(300);
      if (at === 2 && ratio === 0.6 && !failed.current) {
        failed.current = true;
        return { failure: "网络断了" };
      }
    }
    return { image: photo.image };
  };
}

/** 小图之间的缝 */
const GAP = 2;

/** 看图盖在一页小图上：小图这一页设计稿没画，只为看放大出来和缩回去 */
function Media({
  onBack,
  slow = false,
  startMore,
  startZoom,
  startDrop,
}: { onBack: () => void; slow?: boolean } & Pick<
  PhotoViewerProps,
  "startMore" | "startZoom" | "startDrop"
>) {
  const [photos, setPhotos] = useState(PHOTOS);
  const [viewing, setViewing] = useState<{ index: number; from?: Rect } | undefined>({ index: 1 });
  const [first, setFirst] = useState(true);
  const [statusBar, setStatusBar] = useState<"light" | "hidden" | "page">("light");
  const loadOriginal = useSampleOriginals();
  const statusBarStyle = useStatusBarStyle(viewing !== undefined && statusBar !== "page");
  const { scrolled, onScroll } = useScrolled();
  const { width } = useSafeAreaFrame();
  const { paddingLeft, paddingRight } = useSides();
  // 一行三张，中间两条缝。往下取到整像素：交给系统取整可能往上，三张加起来比屏幕宽，第三张就换行了
  const tileSize =
    Math.floor(((width - paddingLeft - paddingRight - 2 * GAP) / 3) * PixelRatio.get()) /
    PixelRatio.get();
  const tiles = useRef(new Map<string, ComponentRef<typeof View>>());

  const measure = async (index: number) => {
    const tile = tiles.current.get(photos[index]?.id ?? "");
    if (!tile) return undefined;
    return new Promise<Rect>((resolve) =>
      tile.measureInWindow((x, y, tileWidth, height) =>
        resolve({ x, y, width: tileWidth, height }),
      ),
    );
  };

  return (
    <View className="flex-1 bg-soft-bg-page">
      <Stack.Screen
        options={{
          statusBarStyle,
          statusBarHidden: viewing !== undefined && statusBar === "hidden",
          autoHideHomeIndicator: viewing !== undefined && statusBar === "hidden",
          // 看图时左右滑是换图，从左边滑也不返回上一页
          gestureEnabled: viewing === undefined,
        }}
      />
      {/* 看图时，Android 读屏不念被盖住的这一页 */}
      <View
        collapsable={false}
        importantForAccessibility={viewing ? "no-hide-descendants" : "auto"}
        className="flex-1"
      >
        <TopBar title="江边两日" scrolled={scrolled} leading={<TopBarBack onPress={onBack} />} />
        <ScrollView
          onScroll={onScroll}
          contentContainerStyle={{
            paddingLeft,
            paddingRight,
            flexDirection: "row",
            flexWrap: "wrap",
            gap: GAP,
          }}
        >
          {photos.map((photo, index) => (
            <Pressable
              key={photo.id}
              ref={(tile) => {
                if (tile) tiles.current.set(photo.id, tile);
                return () => void tiles.current.delete(photo.id);
              }}
              accessibilityRole="imagebutton"
              accessibilityLabel={photo.title}
              onPress={async () => {
                const from = await measure(index);
                setFirst(false);
                setViewing({ index, from });
              }}
              style={{ width: tileSize, height: tileSize }}
            >
              <Image source={photo.image} style={{ width: "100%", height: "100%" }} />
            </Pressable>
          ))}
        </ScrollView>
      </View>
      {viewing && (
        <PhotoViewer
          photos={photos}
          startIndex={viewing.index}
          from={viewing.from}
          measure={measure}
          startMore={first && startMore}
          startZoom={first ? startZoom : undefined}
          startDrop={first ? startDrop : undefined}
          loadOriginal={slow ? loadOriginal : undefined}
          onStatusBarChange={setStatusBar}
          onClosed={() => setViewing(undefined)}
          onLike={({ id }) =>
            setPhotos((all) =>
              all.map((photo) => (photo.id === id ? { ...photo, liked: !photo.liked } : photo)),
            )
          }
          onComment={soon}
          onShare={soon}
          onReadText={soon}
          onSave={() => wait(800)}
          onDelete={async ({ id }) => {
            await wait(800);
            setPhotos((all) => all.filter((photo) => photo.id !== id));
          }}
        />
      )}
    </View>
  );
}
