import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { MapPinOffIcon } from "@ui/mobile-soft/icons";
import { cx, useColor } from "@ui/mobile-soft/lib";
import { PressLayer } from "@ui/mobile-soft/press-layer";
import { Spinner } from "@ui/mobile-soft/spinner";
import { Text } from "@ui/mobile-soft/text";

export type MapViewState = "loaded" | "loading" | "error";

export type MapViewProps = {
  /** 地图服务商的控件，写上 flex-1 就会铺满。加载中和失败时它也在下面，好让它继续加载 */
  children?: ReactNode;
  /** 由项目按地图控件的回调传进来 */
  state?: MapViewState;
  /** 加载失败时点整块地图调用。一般是换一个 key，让地图控件重新挂载 */
  onRetry?: () => void;
  /** 当小图时传：整块可以点，点开进入全屏地图。这时地图自己不能拖 */
  onPress?: () => void;
  /** 小图能点时读屏念的名称，例如“在地图上看滨江图书馆” */
  label?: string;
  /** 全屏地图：没有圆角，大小由 className 决定，例如 absolute inset-0 */
  fullScreen?: boolean;
  /** 只用来排布。小图至少高 180，要更高时写 h-60 这样的类名 */
  className?: string;
  testID?: string;
};

/**
 * 地图 MapView：装地图的容器，管圆角、加载中和加载失败。地图本身由地图服务商绘制，不为它配色；
 * 服务商的标志和版权信息不能被卡片、按钮遮住
 */
export function MapView({
  children,
  state = "loaded",
  onRetry,
  onPress,
  label = "地图",
  fullScreen = false,
  className,
  testID,
}: MapViewProps) {
  // 盖住了、或者整块当成一个按钮时，读屏不进到地图里面
  const hidden = state !== "loaded" || onPress !== undefined;
  return (
    <View
      testID={testID}
      className={cx(
        "overflow-hidden bg-soft-bg-sunken",
        !fullScreen && "min-h-45 rounded-soft-2xl",
        className,
      )}
    >
      <View
        accessibilityElementsHidden={hidden}
        importantForAccessibility={hidden ? "no-hide-descendants" : "auto"}
        className="absolute inset-0"
      >
        {children}
      </View>
      {state === "loading" && <Loading />}
      {state === "error" && <Failed onRetry={onRetry} />}
      {state === "loaded" && onPress && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={onPress}
          className="absolute inset-0"
        >
          {({ pressed }) => <PressLayer pressed={pressed} />}
        </Pressable>
      )}
    </View>
  );
}

const COVER = "absolute inset-0 items-center justify-center gap-2 bg-soft-bg-disabled px-4";

function Loading() {
  const color = useColor("text-secondary");
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="正在加载地图…"
      className={COVER}
    >
      <Spinner size={24} color={color} />
      <Text className="text-soft-sm text-soft-text-secondary">正在加载地图…</Text>
    </View>
  );
}

function Failed({ onRetry }: { onRetry?: () => void }) {
  const color = useColor("text-secondary");
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="地图没有加载出来"
      accessibilityHint="点按重试"
      onPress={onRetry}
      className="absolute inset-0"
    >
      {({ pressed }) => (
        <View className={COVER}>
          <PressLayer pressed={pressed} />
          <MapPinOffIcon size={24} color={color} />
          <Text className="text-center text-soft-sm text-soft-text-secondary">
            地图没有加载出来，点按重试
          </Text>
        </View>
      )}
    </Pressable>
  );
}
