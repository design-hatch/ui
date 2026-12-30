import { useState } from "react";
import { Image, View } from "react-native";
import { type CropArea, CropFrame } from "@ui/mobile-soft/crop-frame";
import { Text } from "@ui/mobile-soft/text";
import { SAMPLE_IMAGE } from "../../../sample-image";
import { Section } from "../../../section";

/** 当作一张 1600×900 的照片 */
const SIZE = { width: 1600, height: 900 };

export function CropFrameDemo() {
  return (
    <Section title="裁剪框">
      <Example shape="circle" className="h-[436px]" />
      <Example shape="rect" className="h-[350px]" />
    </Section>
  );
}

function Example({ shape, className }: { shape: "circle" | "rect"; className: string }) {
  const [area, setArea] = useState<CropArea>();
  return (
    <View className="gap-2">
      <View className="-mx-4">
        <CropFrame
          image={SAMPLE_IMAGE}
          imageSize={SIZE}
          shape={shape}
          onCropChange={setArea}
          className={className}
          testID={`crop-${shape}`}
        />
      </View>
      {area && (
        <View className="flex-row items-center gap-3">
          <Cropped area={area} round={shape === "circle"} />
          <Text className="flex-1 text-soft-xs text-soft-text-secondary">
            {`照这个范围裁出来的样子。位置 ${area.x}, ${area.y}，大小 ${area.width}×${area.height}，原图 ${SIZE.width}×${SIZE.height}`}
          </Text>
        </View>
      )}
    </View>
  );
}

/** 按交出来的范围显示原图的那一块，用来核对和框里看到的一样 */
function Cropped({ area, round }: { area: CropArea; round: boolean }) {
  const scale = 72 / area.height;
  return (
    <View
      className={round ? "overflow-hidden rounded-soft-full" : "overflow-hidden"}
      style={{ width: area.width * scale, height: 72 }}
    >
      <Image
        source={SAMPLE_IMAGE}
        resizeMode="stretch"
        style={{
          position: "absolute",
          left: -area.x * scale,
          top: -area.y * scale,
          width: SIZE.width * scale,
          height: SIZE.height * scale,
        }}
      />
    </View>
  );
}
