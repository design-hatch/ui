import { useCarousel } from "@ui/base-native/carousel";
import { Children, isValidElement, type ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { PageIndicator } from "../navigation/page-indicator";
import { withClasses } from "../parts/classes";

/** 第一页离左边、最后一页离右边的距离 */
const MARGIN = 16;
/** 两页之间的距离。整页的和边距一样宽，停住时旁边那一页正好在外面，不会露出一条边 */
const GAPS = { full: MARGIN, peek: 12 } as const;
/** 自动播放时每页停多久，单位毫秒 */
const STAY = 5000;

export type CarouselClassNames = {
  /** 每一页的外框：高度、圆角。宽度由 type 定，不能改 */
  page?: string;
};

export type CarouselProps = {
  /** 按部位加类名，改局部的样子 */
  classNames?: CarouselClassNames;
  /**
   * 每个孩子是一页，放什么都行：铺满的图用 ImageFill，能点的在外面包一层 Pressable。
   * 每页默认高 180、圆角 24，超出的裁掉
   */
  children: ReactNode;
  /**
   * 一次看到多少，默认 full
   *
   * - `full`：一次一页，左右各留 16
   * - `peek`：露出下一页的一部分，提示后面还有
   */
  type?: "full" | "peek";
  /**
   * 每 5 秒翻一页。手指按住时先停下，自己翻过以后就不再自动翻；滑到屏幕外面、开着“减弱动态效果”时也不翻。
   * 换到别的页面后它还在后面的，由使用方改成 false
   */
  autoPlay?: boolean;
  /** 只用来排布。左右已经留了 16，外面不要再留 */
  className?: string;
  /** 测试标识，自动化测试用它找到这个组件，界面上看不到 */
  testID?: string;
};

/** 轮播 Carousel：左右滑动一页一页看，下面显示翻到了第几页 */
export function Carousel({
  children,
  type = "full",
  autoPlay = false,
  className,
  classNames,
  testID,
}: CarouselProps) {
  const pages = Children.toArray(children);
  const count = pages.length;
  const { index, slide, box, scroller } = useCarousel({
    count,
    slideWidth: (width) => (type === "full" ? width - MARGIN * 2 : Math.round(width * 0.8)),
    gap: GAPS[type],
    margin: MARGIN,
    stay: autoPlay ? STAY : undefined,
  });
  if (count === 0) return null;

  return (
    <View {...box} testID={testID} className={className}>
      <ScrollView
        {...scroller}
        contentContainerStyle={{ paddingHorizontal: MARGIN, gap: GAPS[type] }}
      >
        {pages.map((page, order) => (
          <View
            key={isValidElement(page) && page.key !== null ? page.key : order}
            style={{ width: slide }}
            className={withClasses("h-45 overflow-hidden rounded-soft-3xl", classNames?.page)}
          >
            {page}
          </View>
        ))}
      </ScrollView>
      {count > 1 && (
        <View className="mt-2 items-center">
          <PageIndicator index={index} count={count} />
        </View>
      )}
    </View>
  );
}
