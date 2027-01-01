import { useState } from "react";
import { View } from "react-native";
import { Button } from "@ui/mobile-soft/button";
import { Carousel } from "@ui/mobile-soft/carousel";
import { Text } from "@ui/mobile-soft/text";
import { PictureSlide, type PictureSlideProps } from "../../components/picture-slide";
import { BROKEN_IMAGE, SAMPLE_IMAGE } from "../../sample-image";
import { Section } from "../../section";

/** 几种颜色的渐变，翻页时才分得清是哪一张 */
const gradient = (data: string) => ({ uri: `data:image/png;base64,${data}` });
const ITEMS: (PictureSlideProps & { name: string })[] = [
  { image: SAMPLE_IMAGE, name: "蓝色到橙色的渐变" },
  {
    image: gradient(
      "iVBORw0KGgoAAAANSUhEUgAAAAYAAAAECAIAAAAiZtkUAAAAV0lEQVR42gFMALP/AMje/r7Y/rXT/qvN/qLH/pjC/gC41P6uz/6lyf6bw/6Svv+IuP8AqMv+nsX+lcD/i7r/grT/eK7/AJjC/o68/4W2/3uw/3Kr/2il/5UKOEA6QAv5AAAAAElFTkSuQmCC",
    ),
    name: "蓝色的渐变",
  },
  {
    image: gradient(
      "iVBORw0KGgoAAAANSUhEUgAAAAYAAAAECAIAAAAiZtkUAAAAV0lEQVR42gFMALP/AMDoybbkwa3fuqPasprWqpDSogCw4Lym3LSd2K2T06WKzp2AypYAoNmvltSojdCgg8yYeseRcMKJAJDSoobNm33Ik3PEi2rAhGC7fI+/MGBCVcRCAAAAAElFTkSuQmCC",
    ),
    name: "绿色的渐变",
  },
  {
    image: gradient(
      "iVBORw0KGgoAAAANSUhEUgAAAAYAAAAECAIAAAAiZtkUAAAAV0lEQVR42gFMALP/AP/UuP7Nrf3Fovy+l/u3jPqwgQD9yKb8wZv7uZD6soX5q3r4o28A+7yT+rSI+a19+KZy955n9pdcAPqwgfiodveha/aaYPWSVfSLShpRM/PNCFstAAAAAElFTkSuQmCC",
    ),
    name: "橙色的渐变",
  },
];

export function CarouselDemo() {
  const [opened, setOpened] = useState("");
  const [playing, setPlaying] = useState(false);
  return (
    <Section title="轮播">
      {/* 轮播左右自己留了 16，这里抵消展示页的边距 */}
      <View className="-mx-4 gap-4">
        <Text className="mx-4 text-soft-xs text-soft-text-secondary">
          {`整张，能点开${opened && `。点了：${opened}`}`}
        </Text>
        <Carousel testID="carousel-full">
          {ITEMS.map(({ image, name }) => (
            <PictureSlide key={name} image={image} onPress={() => setOpened(name)} />
          ))}
        </Carousel>
        <Text className="mx-4 text-soft-xs text-soft-text-secondary">
          露出下一张；超过 5 张用数字，有一张还没拿到地址、一张加载不了
        </Text>
        <Carousel type="peek" testID="carousel-peek">
          {ITEMS.map(({ image, name }) => (
            <PictureSlide key={name} image={image} />
          ))}
          <PictureSlide image={null} />
          <PictureSlide image={BROKEN_IMAGE} />
        </Carousel>
        <View className="mx-4 flex-row items-center gap-3">
          <Text className="flex-1 text-soft-xs text-soft-text-secondary">
            自动播放，5 秒一张；自己翻过以后就停下
          </Text>
          <Button
            variant="elevated"
            size="sm"
            label={playing ? "停止" : "开始"}
            onPress={() => setPlaying(!playing)}
          />
        </View>
        <Carousel key={String(playing)} autoPlay={playing} testID="carousel-auto">
          {ITEMS.map(({ image, name }) => (
            <PictureSlide key={name} image={image} />
          ))}
        </Carousel>
        <Text className="mx-4 text-soft-xs text-soft-text-secondary">
          每页放别的内容，高度改成 96
        </Text>
        <Carousel classNames={{ page: "h-24" }} testID="carousel-any">
          {["第一页", "第二页", "第三页"].map((name) => (
            <View key={name} className="flex-1 justify-center bg-soft-brand-muted px-4">
              <Text className="text-soft-lg font-soft-semibold text-soft-brand-text">{name}</Text>
              <Text className="text-soft-sm text-soft-text-secondary">一页里放什么都行</Text>
            </View>
          ))}
        </Carousel>
      </View>
    </Section>
  );
}
