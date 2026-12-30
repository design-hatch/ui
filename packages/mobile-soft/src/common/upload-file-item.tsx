import { Pressable, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { CloseIcon, FileTextIcon, RotateCwIcon, TrashIcon } from "./icons";
import { cx, type IconComponent, useColor } from "./lib";
import { PressLayer } from "./press-layer";
import { useProgress } from "../parts/progress";
import { Text } from "./text";

/** 等待中、上传中、已上传、失败 */
export type UploadState = "waiting" | "uploading" | "done" | "error";

export type UploadFileItemProps = {
  /** 太长时省略中间，保留扩展名 */
  name: string;
  /** 文件大小，单位是字节。没有大小的记录不传，不写成 0 */
  size?: number;
  state?: UploadState;
  /** 已经传了百分之几，0 到 100，上传中才显示 */
  progress?: number;
  /** 失败的原因，例如“网络已断开” */
  reason?: string;
  /** 代替名称下面那一行，例如会自己接着传时写“断在 0.8 / 2.1 MB，会自己接着传” */
  note?: string;
  /** 按文件类型换，默认是文档 */
  icon?: IconComponent;
  /** 失败时重试。不传就没有这个按钮 */
  onRetry?: () => void;
  /** 等待中和上传中是取消，其余是删除。不传就没有这个按钮 */
  onRemove?: () => void;
  testID?: string;
};

const UNITS = ["B", "KB", "MB", "GB"] as const;

/** 写成“2.4 MB”；传了 sent 就连已经传了多少一起写，例如“1.4 / 2.4 MB”。和手机自带的文件管理一样，满 1000 进一位 */
export function formatSize(bytes: number, sent?: number): string {
  let unit = 0;
  let scale = 1;
  while (bytes / scale >= 999.5 && unit < UNITS.length - 1) {
    scale *= 1000;
    unit += 1;
  }
  const digits = unit >= 2 && bytes / scale < 9.95 ? 1 : 0;
  const total = `${(bytes / scale).toFixed(digits)} ${UNITS[unit]}`;
  return sent === undefined ? total : `${(sent / scale).toFixed(digits)} / ${total}`;
}

/** 上传文件项 UploadFileItem：一个文件一行，显示名称、大小和进度。文件上传和消息气泡共用 */
export function UploadFileItem({
  name,
  size,
  state = "done",
  progress = 0,
  reason,
  note: customNote,
  icon: Icon = FileTextIcon,
  onRetry,
  onRemove,
  testID,
}: UploadFileItemProps) {
  const iconColor = useColor("brand-text");
  const { percent, animated, accessibility } = useProgress({
    value: progress,
    state: "running",
    label: name,
    result: "",
  });
  // 填充和轨道一样长，往左移出去没完成的部分，这样右端一直是圆的
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: `${animated.get() - 100}%` }],
  }));

  const failed = state === "error";
  const total = size === undefined ? undefined : formatSize(size);
  const note =
    customNote ??
    {
      waiting: total ? `等待上传 · ${total}` : "等待上传",
      uploading: size === undefined ? `${percent}%` : formatSize(size, (size * percent) / 100),
      done: total,
      error: reason ? `上传失败，${reason}` : "上传失败",
    }[state];
  const retry = failed ? onRetry : undefined;

  return (
    <View
      testID={testID}
      className="min-h-18 flex-row items-center gap-3 rounded-soft-2xl bg-soft-bg-surface pl-4 pr-3 shadow-soft-sm"
    >
      <View className="h-10 w-10 items-center justify-center rounded-soft-lg bg-soft-brand-muted">
        <Icon size={20} color={iconColor} />
      </View>
      <View
        {...(state === "uploading"
          ? accessibility
          : { accessible: true, accessibilityLabel: note ? `${name}，${note}` : name })}
        accessibilityLiveRegion={failed ? "polite" : "none"}
        className="flex-1 py-2.5"
      >
        <Text
          numberOfLines={1}
          ellipsizeMode="middle"
          className="text-soft-lg text-soft-text-primary"
        >
          {name}
        </Text>
        {note && (
          <Text
            className={cx(
              "text-soft-sm",
              failed ? "text-soft-error-text" : "text-soft-text-secondary",
            )}
          >
            {note}
          </Text>
        )}
        {state === "uploading" && (
          <View className="pt-1">
            <View className="h-1 overflow-hidden rounded-soft-full bg-soft-border-default">
              <Animated.View style={[{ height: "100%" }, slide]}>
                <View className="flex-1 rounded-soft-full bg-soft-border-selected" />
              </Animated.View>
            </View>
          </View>
        )}
      </View>
      {(retry || onRemove) && (
        <View className="flex-row">
          {retry && (
            <ItemAction
              icon={RotateCwIcon}
              color="brand-text"
              label={`重试 ${name}`}
              onPress={retry}
              side={onRemove && "left"}
            />
          )}
          {onRemove && (
            <ItemAction
              icon={state === "done" ? TrashIcon : CloseIcon}
              color="text-secondary"
              label={`${state === "waiting" || state === "uploading" ? "取消上传" : "删除"} ${name}`}
              onPress={onRemove}
              side={retry && "right"}
            />
          )}
        </View>
      )}
    </View>
  );
}

/** 右边 32 的按钮，点按区域扩大到 48。不用 IconButton：两个挨在一起时它们的点按区域会重叠，点重试容易点成删除 */
function ItemAction({
  icon: Icon,
  color,
  label,
  onPress,
  side,
}: {
  icon: IconComponent;
  color: string;
  label: string;
  onPress: () => void;
  /** 两个按钮时自己在哪一边，只往外扩大 */
  side?: "left" | "right";
}) {
  const iconColor = useColor(color);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={{
        top: 8,
        bottom: 8,
        left: side === "right" ? 0 : side ? 16 : 8,
        right: side === "left" ? 0 : side ? 16 : 8,
      }}
      onPress={onPress}
    >
      {({ pressed }) => (
        <View className="h-8 w-8 items-center justify-center">
          <PressLayer pressed={pressed} className="rounded-soft-full" />
          <Icon size={20} color={iconColor} />
        </View>
      )}
    </Pressable>
  );
}
