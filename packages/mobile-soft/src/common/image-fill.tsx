import { type ImageLoadOptions, useImageLoad } from "@ui/base-native/image-load";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { ImageIcon, ImageOffIcon } from "./icons";
import { useColor } from "./lib";
import { PressLayer } from "./press-layer";
import { Text } from "./text";

export type { ImageState } from "@ui/base-native/image-load";

export type ImageFillProps = {
  /** 传 null 表示还没拿到地址，一直显示加载中 */
  source: ImageLoadOptions["source"];
  /** 加载到哪一步变了就调用，参数是 loading、loaded 或 error */
  onStateChange?: ImageLoadOptions["onStateChange"];
};

/** 铺满父级的一张图，裁掉多出来的部分；加载中和加载失败时显示占位。图片、卡片、轮播共用，圆角和高度由父级决定 */
export function ImageFill({ source, onStateChange }: ImageFillProps) {
  const { state, retry, key, image } = useImageLoad({ source, onStateChange });
  const loadingColor = useColor("text-disabled");
  const errorColor = useColor("text-secondary");

  return (
    <View className="flex-1 bg-soft-bg-disabled">
      {source !== null && (
        <Image
          key={key}
          {...image}
          source={source}
          // 写在 style 里：不写死宽高时，图片会按自己的大小显示
          style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]}
        />
      )}
      {state === "error" ? (
        <Pressable onPress={retry} className="flex-1">
          {({ pressed }) => (
            <View className="flex-1 items-center justify-center gap-1">
              <PressLayer pressed={pressed} />
              <ImageOffIcon size={24} color={errorColor} />
              <Text className="text-soft-xs text-soft-text-secondary">点按重试</Text>
            </View>
          )}
        </Pressable>
      ) : (
        <View className="flex-1 items-center justify-center">
          {state === "loading" && <ImageIcon size={32} color={loadingColor} />}
        </View>
      )}
    </View>
  );
}
