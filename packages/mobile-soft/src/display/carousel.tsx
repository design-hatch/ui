import { useCarousel } from "@ui/base-native/carousel";
import { usePressable } from "@ui/base-native/pressable";
import { type ImageSourcePropType, Pressable, ScrollView, View } from "react-native";
import { ImageFill } from "../common/image-fill";
import { PressLayer } from "../common/press-layer";
import { PageIndicator } from "../navigation/page-indicator";

/** 第一张离左边、最后一张离右边的距离 */
const MARGIN = 16;
/** 两张之间的距离。整张的和边距一样宽，停住时旁边那张正好在外面，不会露出一条边 */
const GAPS = { full: MARGIN, peek: 12 } as const;
/** 自动播放时每张停多久，单位毫秒 */
const STAY = 5000;

export type CarouselItem = {
  /** 传 null 表示还没拿到地址，显示占位 */
  image: ImageSourcePropType | null;
  /** 图里是什么，读屏会念 */
  label: string;
  onPress?: () => void;
};

export type CarouselProps = {
  items: readonly CarouselItem[];
  /** full 一次一张，左右各留 16；peek 露出下一张的一部分 */
  type?: "full" | "peek";
  /**
   * 每 5 秒翻一张。手指按住时先停下，自己翻过以后就不再自动翻；滑到屏幕外面、开着“减弱动态效果”或读屏时也不翻。
   * 换到别的页面后它还在后面的，由使用方改成 false
   */
  autoPlay?: boolean;
  /** 读屏念的名称 */
  accessibilityLabel?: string;
  /** 只用来排布。左右已经留了 16，外面不要再留 */
  className?: string;
  testID?: string;
};

/** 轮播 Carousel：左右滑动看几张大图，下面显示翻到了第几张 */
export function Carousel({
  items,
  type = "full",
  autoPlay = false,
  accessibilityLabel = "轮播图",
  className,
  testID,
}: CarouselProps) {
  const count = items.length;
  const { index, slide, box, scroller } = useCarousel({
    count,
    slideWidth: (width) => (type === "full" ? width - MARGIN * 2 : Math.round(width * 0.8)),
    gap: GAPS[type],
    margin: MARGIN,
    stay: autoPlay ? STAY : undefined,
    spoken: {
      label: accessibilityLabel,
      value: (page) => `第 ${page + 1} 张，共 ${count} 张，${items[page]?.label}`,
      next: "下一张",
      previous: "上一张",
    },
    onOpen: (page) => items[page]?.onPress,
  });
  if (count === 0) return null;

  return (
    <View {...box} testID={testID} className={className}>
      <ScrollView
        {...scroller}
        contentContainerStyle={{ paddingHorizontal: MARGIN, gap: GAPS[type] }}
      >
        {items.map((each, page) => (
          <View
            key={page}
            style={{ width: slide }}
            className="h-45 overflow-hidden rounded-soft-3xl"
          >
            <Slide {...each} />
          </View>
        ))}
      </ScrollView>
      {count > 1 && (
        <View importantForAccessibility="no-hide-descendants" className="mt-2 items-center">
          <PageIndicator index={index} count={count} />
        </View>
      )}
    </View>
  );
}

function Slide({ image, onPress }: CarouselItem) {
  const button = usePressable({ onPress });
  if (!onPress) return <ImageFill source={image} />;
  return (
    <Pressable {...button.props} className="flex-1">
      {({ pressed }) => (
        <>
          <ImageFill source={image} />
          {/* 图片会盖住底下的，所以放在后面 */}
          <PressLayer pressed={pressed} />
        </>
      )}
    </Pressable>
  );
}
