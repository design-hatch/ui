import { useEffect } from "react";
import { type ImageSourcePropType, Pressable, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { usePressable } from "@ui/base-native/pressable";
import { FieldNote } from "../parts/field";
import { CloseIcon, EllipsisIcon, PlusIcon, RotateCwIcon } from "../common/icons";
import { ImageFill } from "../common/image-fill";
import { cx, useColor } from "../common/lib";
import { move } from "../common/motion";
import { PressLayer } from "../common/press-layer";
import { ProgressRing } from "../feedback/progress-ring";
import { Text } from "../common/text";

/** 等待中、上传中、已上传、失败 */
export type UploadImageState = "waiting" | "uploading" | "done" | "error";

export type UploadImage = {
  /** 同一组里不能重复，删除和重试时用来认是哪一张 */
  id: string;
  /** 选好的本地图片就行，不用等上传完 */
  source: ImageSourcePropType;
  state: UploadImageState;
  /** 上传中的进度，0 到 100 */
  progress?: number;
};

export type ImageUploadProps = {
  label: string;
  images: readonly UploadImage[];
  /** 最多几张，传满以后不再显示添加 */
  max: number;
  /** 点添加时调用，由使用方打开相册；还能选几张是 max 减去现有的 */
  onAdd: () => void;
  onRemove: (id: string) => void;
  onRetry: (id: string) => void;
  /** 下面的说明，例如格式和大小的限制。有图片失败时换成失败的提示 */
  helper?: string;
  /** 整组的错误，例如“请至少上传 1 张” */
  error?: string;
  /** 不能添加，也不能删除 */
  disabled?: boolean;
  /** 只用来排布 */
  className?: string;
  testID?: string;
};

/** 图片上传 ImageUpload：一行三张，各自显示进度，失败的点图重试。选图和上传由使用方做，状态从外面传进来 */
export function ImageUpload({
  label,
  images,
  max,
  onAdd,
  onRemove,
  onRetry,
  helper,
  error,
  disabled = false,
  className,
  testID,
}: ImageUploadProps) {
  const failed = images.filter((image) => image.state === "error").length;
  return (
    <View testID={testID} className={cx("gap-2", className)}>
      <Text
        className={cx(
          "text-soft-md font-soft-medium",
          disabled ? "text-soft-text-disabled" : "text-soft-text-primary",
        )}
      >
        {label}
      </Text>
      {/* 每格四周留 4，外面再收回来：三格平分宽度，间隔 8 */}
      <View className="-m-1 flex-row flex-wrap">
        {images.map(({ id, ...image }, index) => (
          <View key={id} className="w-1/3 p-1">
            <UploadImageItem
              {...image}
              name={`第 ${index + 1} 张图片`}
              onRetry={() => onRetry(id)}
              onRemove={disabled ? undefined : () => onRemove(id)}
            />
          </View>
        ))}
        {images.length < max && (
          <View className="w-1/3 p-1">
            <AddImage disabled={disabled} onPress={onAdd} />
          </View>
        )}
      </View>
      <View className="flex-row gap-2">
        <FieldNote
          helper={helper}
          error={error ?? (failed > 0 ? `${failed} 张上传失败，点按图片重试` : undefined)}
          disabled={disabled}
          className="flex-1"
        />
        <Text
          accessibilityLabel={`已添加 ${images.length} 张，最多 ${max} 张`}
          className={cx(
            "ml-auto text-soft-sm",
            disabled ? "text-soft-text-disabled" : "text-soft-text-secondary",
          )}
        >
          {images.length}/{max}
        </Text>
      </View>
    </View>
  );
}

function AddImage({ disabled, onPress }: { disabled: boolean; onPress: () => void }) {
  const color = useColor(disabled ? "text-disabled" : "brand-text");
  const { props } = usePressable({ onPress, disabled });
  return (
    <Pressable {...props}>
      {({ pressed }) => (
        <View
          className={cx(
            "aspect-square items-center justify-center gap-1 rounded-soft-xl",
            disabled ? "bg-soft-bg-disabled shadow-none" : "bg-soft-bg-surface shadow-soft-sm",
          )}
        >
          <PressLayer pressed={pressed} className="rounded-soft-xl" />
          <PlusIcon size={24} color={color} />
          <Text
            className={cx(
              "text-soft-xs",
              disabled ? "text-soft-text-disabled" : "text-soft-text-secondary",
            )}
          >
            添加图片
          </Text>
        </View>
      )}
    </Pressable>
  );
}

export type UploadImageItemProps = Omit<UploadImage, "id"> & {
  /** 读屏念的名称，例如“第 1 张图片” */
  name: string;
  onRetry: () => void;
  /** 不传就没有删除按钮 */
  onRemove?: () => void;
};

/** 图片上传里的一张 UploadImageItem，和父级一样宽的方格 */
export function UploadImageItem({
  source,
  state,
  progress = 0,
  name,
  onRetry,
  onRemove,
}: UploadImageItemProps) {
  const done = state === "done";

  // 没传完的图片变淡，上面的文字才看得清
  const shown = useSharedValue(done ? 1 : 0.3);
  useEffect(() => {
    shown.set(move(done ? 1 : 0.3));
  }, [done, shown]);
  const fade = useAnimatedStyle(() => ({ opacity: shown.get() }));

  return (
    <View
      className={cx(
        "aspect-square rounded-soft-xl bg-soft-bg-surface",
        done ? "shadow-none" : "shadow-soft-sm",
      )}
    >
      <Animated.View
        // 没传完时由上面的进度和重试来念、来点
        pointerEvents={done ? "auto" : "none"}
        accessibilityElementsHidden={!done}
        importantForAccessibility={done ? "auto" : "no-hide-descendants"}
        style={[StyleSheet.absoluteFill, fade]}
      >
        <View className="flex-1 overflow-hidden rounded-soft-xl">
          <ImageFill source={source} accessibilityLabel={name} />
        </View>
      </Animated.View>

      {(state === "waiting" || state === "uploading") && (
        <View className="flex-1 items-center justify-center gap-1">
          {state === "waiting" ? (
            <>
              <ProgressRing size={36} value={0} icon={EllipsisIcon} label={`${name}，等待上传`} />
              <Text
                accessible={false}
                importantForAccessibility="no"
                className="text-soft-xs text-soft-text-secondary"
              >
                等待中
              </Text>
            </>
          ) : (
            <ProgressRing size={44} value={progress} label={`${name}，正在上传`} />
          )}
        </View>
      )}
      {state === "error" && <Retry name={name} onPress={onRetry} />}
      {onRemove && <Remove name={name} onPress={onRemove} />}
    </View>
  );
}

/** 传失败时盖满整格，点一下重试 */
function Retry({ name, onPress }: { name: string; onPress: () => void }) {
  const color = useColor("error-text");
  const { props } = usePressable({ onPress, label: `${name}，上传失败` });
  return (
    <Pressable {...props} accessibilityHint="点按重试" className="flex-1">
      {({ pressed }) => (
        <View className="flex-1 items-center justify-center gap-1 rounded-soft-xl border-[1.5px] border-soft-error-text">
          <PressLayer pressed={pressed} className="rounded-[14.5px]" />
          <RotateCwIcon size={20} color={color} />
          <Text className="text-soft-xs text-soft-error-text">点按重试</Text>
        </View>
      )}
    </Pressable>
  );
}

/** 右上角的删除按钮 */
function Remove({ name, onPress }: { name: string; onPress: () => void }) {
  const color = useColor("text-primary");
  // 按钮是 24，点按区域按量到的高度补到 48
  const { props } = usePressable({ onPress, label: `删除${name}` });
  return (
    <Pressable {...props} className="absolute right-1.5 top-1.5">
      {({ pressed }) => (
        <View className="h-6 w-6 items-center justify-center rounded-soft-full bg-soft-bg-raised shadow-soft-sm">
          <PressLayer pressed={pressed} className="rounded-soft-full" />
          <CloseIcon size={14} color={color} />
        </View>
      )}
    </Pressable>
  );
}
