import { useEffect, useState } from "react";
import type { ImageSourcePropType } from "react-native";
import { View } from "react-native";
import { AvatarUpload } from "@ui/mobile-soft/avatar-upload";
import { Text } from "@ui/mobile-soft/text";
import { SAMPLE_IMAGE } from "../../../sample-image";
import { Section } from "../../../section";

const nothing = () => {};

export function AvatarUploadDemo() {
  const [image, setImage] = useState<ImageSourcePropType>();
  const [state, setState] = useState<"uploading" | "error">();
  const [times, setTimes] = useState(0);
  // 假装在上传，第一次会失败
  useEffect(() => {
    if (state !== "uploading") return;
    const timer = setTimeout(() => setState(times === 1 ? "error" : undefined), 1500);
    return () => clearTimeout(timer);
  }, [state, times]);
  const upload = () => {
    setImage(SAMPLE_IMAGE);
    setTimes(times + 1);
    setState("uploading");
  };
  return (
    <Section title="头像上传">
      <View className="flex-row flex-wrap gap-x-6 gap-y-4">
        <AvatarUpload onPress={nothing} onRetry={nothing} />
        <AvatarUpload image={SAMPLE_IMAGE} onPress={nothing} onRetry={nothing} />
        <AvatarUpload image={SAMPLE_IMAGE} state="uploading" onPress={nothing} onRetry={nothing} />
        <AvatarUpload image={SAMPLE_IMAGE} state="error" onPress={nothing} onRetry={nothing} />
      </View>
      <Text className="text-soft-xs text-soft-text-secondary">点一点：第一次会失败，再点重试</Text>
      <AvatarUpload
        image={image}
        state={state}
        onPress={upload}
        onRetry={upload}
        className="self-center"
        testID="avatar-upload"
      />
    </Section>
  );
}
