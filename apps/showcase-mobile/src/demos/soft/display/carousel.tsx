import { useState } from "react";
import { View } from "react-native";
import { Button } from "@ui/mobile-soft/button";
import { Carousel, type CarouselItem } from "@ui/mobile-soft/carousel";
import { Text } from "@ui/mobile-soft/text";
import { BROKEN_IMAGE, SAMPLE_IMAGE } from "../../../sample-image";
import { Section } from "../../../section";

/** 几种颜色的渐变，翻页时才分得清是哪一张 */
const gradient = (data: string) => ({ uri: `data:image/png;base64,${data}` });
const ITEMS: CarouselItem[] = [
  { image: SAMPLE_IMAGE, label: "蓝色到橙色的渐变" },
  {
    image: gradient(
      "iVBORw0KGgoAAAANSUhEUgAAAAYAAAAECAIAAAAiZtkUAAAAV0lEQVR42gFMALP/AMje/r7Y/rXT/qvN/qLH/pjC/gC41P6uz/6lyf6bw/6Svv+IuP8AqMv+nsX+lcD/i7r/grT/eK7/AJjC/o68/4W2/3uw/3Kr/2il/5UKOEA6QAv5AAAAAElFTkSuQmCC",
    ),
    label: "蓝色的渐变",
  },
  {
    image: gradient(
      "iVBORw0KGgoAAAANSUhEUgAAAAYAAAAECAIAAAAiZtkUAAAAV0lEQVR42gFMALP/AMDoybbkwa3fuqPasprWqpDSogCw4Lym3LSd2K2T06WKzp2AypYAoNmvltSojdCgg8yYeseRcMKJAJDSoobNm33Ik3PEi2rAhGC7fI+/MGBCVcRCAAAAAElFTkSuQmCC",
    ),
    label: "绿色的渐变",
  },
  {
    image: gradient(
      "iVBORw0KGgoAAAANSUhEUgAAAAYAAAAECAIAAAAiZtkUAAAAV0lEQVR42gFMALP/AP/UuP7Nrf3Fovy+l/u3jPqwgQD9yKb8wZv7uZD6soX5q3r4o28A+7yT+rSI+a19+KZy955n9pdcAPqwgfiodveha/aaYPWSVfSLShpRM/PNCFstAAAAAElFTkSuQmCC",
    ),
    label: "橙色的渐变",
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
        <Carousel
          items={ITEMS.map((item) => ({ ...item, onPress: () => setOpened(item.label) }))}
          testID="carousel-full"
        />
        <Text className="mx-4 text-soft-xs text-soft-text-secondary">
          露出下一张；超过 5 张用数字，有一张还没拿到地址、一张加载不了
        </Text>
        <Carousel
          type="peek"
          items={[
            ...ITEMS,
            { image: null, label: "还没拿到地址的图" },
            { image: BROKEN_IMAGE, label: "加载不了的图" },
          ]}
          testID="carousel-peek"
        />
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
        <Carousel key={String(playing)} items={ITEMS} autoPlay={playing} testID="carousel-auto" />
      </View>
    </Section>
  );
}
