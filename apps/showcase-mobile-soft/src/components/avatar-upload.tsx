import { type ImageSourcePropType, Pressable, View } from "react-native";
import { Avatar } from "@ui/mobile-soft/avatar";
import { CameraIcon, RotateCwIcon } from "@ui/mobile-soft/icons";
import { spokenState } from "@ui/base-native/spoken";
import { cx, useColor } from "@ui/mobile-soft/lib";
import { PressLayer } from "@ui/mobile-soft/press-layer";
import { Spinner } from "@ui/mobile-soft/spinner";
import { Text } from "@ui/mobile-soft/text";

export type AvatarUploadProps = {
  /** 当前的头像。选好以后马上换成裁好的那张，不用等上传完；没有就不传 */
  image?: ImageSourcePropType;
  /** 上传中和失败时才传 */
  state?: "uploading" | "error";
  /** 点头像或者右下角的按钮，由使用方打开相册，选好先用 CropFrame 裁成圆形再上传 */
  onPress: () => void;
  /** 失败时点一下，重新上传同一张 */
  onRetry: () => void;
  /** 只用来排布，例如 self-center */
  className?: string;
  testID?: string;
};

/** 头像上传 AvatarUpload：放在页面底色上，右下角的按钮外面描了一圈底色 */
export function AvatarUpload({
  image,
  state,
  onPress,
  onRetry,
  className,
  testID,
}: AvatarUploadProps) {
  const uploading = state === "uploading";
  const failed = state === "error";
  const spinnerColor = useColor("border-selected");
  const iconColor = useColor(failed ? "error-on-solid" : "brand-on-solid");
  const Icon = failed ? RotateCwIcon : CameraIcon;
  const text = uploading
    ? "正在上传…"
    : failed
      ? "上传失败，点按重试"
      : image
        ? "更换头像"
        : "添加头像";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={text}
      {...spokenState({ disabled: uploading, busy: uploading })}
      // 失败时主动念出来
      accessibilityLiveRegion={failed ? "polite" : "none"}
      disabled={uploading}
      onPress={failed ? onRetry : onPress}
      testID={testID}
      className={cx("items-center gap-2", className)}
    >
      {({ pressed }) => (
        <>
          <View className="h-20 w-20">
            <View className={cx(state && "opacity-65")}>
              <Avatar size="xl" image={image} />
            </View>
            <PressLayer pressed={pressed} className="rounded-soft-full" />
            {uploading ? (
              <View className="absolute inset-0 items-center justify-center">
                <Spinner size={24} color={spinnerColor} />
              </View>
            ) : (
              // 按钮是 32，描边在外面，贴着头像的右下角。描边用外面一层画：写成 border 会在外沿漏出一丝按钮的颜色
              <View className="absolute -bottom-0.5 -right-0.5 rounded-soft-full bg-soft-bg-page p-0.5">
                <View
                  className={cx(
                    "h-8 w-8 items-center justify-center rounded-soft-full",
                    failed ? "bg-soft-error-solid" : "bg-soft-brand-solid",
                  )}
                >
                  <Icon size={16} color={iconColor} />
                </View>
              </View>
            )}
          </View>
          <Text
            className={cx(
              "text-soft-sm",
              failed ? "text-soft-error-text" : "text-soft-text-secondary",
            )}
          >
            {text}
          </Text>
        </>
      )}
    </Pressable>
  );
}
