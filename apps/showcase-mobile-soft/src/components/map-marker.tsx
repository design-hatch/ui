import { Pressable, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { type IconComponent, useColor } from "@ui/mobile-soft/lib";
import { usePresence } from "@ui/mobile-soft/motion";
import { Text } from "@ui/mobile-soft/text";

/** 水滴形，画在 40×48 里，尖端在下边的正中间 */
const PIN =
  "M20 1c-10.5 0-19 8.5-19 19 0 8.6 5.8 15.2 11.2 19.4 2.7 2.1 5 4.6 6.1 6.6a1.95 1.95 0 0 0 3.4 0c1.1-2 3.4-4.5 6.1-6.6 5.4-4.2 11.2-10.8 11.2-19.4 0-10.5-8.5-19-19-19z";

const PINS = {
  place: { width: 40, height: 48, icon: 20, fill: "bg-raised", color: "brand-text" },
  selected: { width: 56, height: 67, icon: 28, fill: "brand-solid", color: "brand-on-solid" },
} as const;
/** 选中后放大到几倍 */
const GROWTH = PINS.selected.width / PINS.place.width;
/** 没选中时，点按区域的宽和高 */
const TOUCH = 48;

type PlaceProps = {
  icon: IconComponent;
  /** 地点的名称，读屏会念 */
  label: string;
  /** 选中后放大、换成品牌色，同时显示这个地点的卡片 */
  selected?: boolean;
  /** 不传就只显示，不挡住地图的拖动，例如选位置时固定在画面中间的那个 */
  onPress?: () => void;
};

type ClusterProps = {
  /** 合并了几个地点 */
  count: number;
  /** 一般是放大地图 */
  onPress?: () => void;
};

export type MapMarkerProps = { testID?: string } & (
  | ({ type?: "place" } & PlaceProps)
  /** 地点太密时合并成一个数字 */
  | ({ type: "cluster" } & ClusterProps)
  /** 我的位置 */
  | { type: "me" }
);

/**
 * 地图标记 MapMarker：放进地图控件的自定义标记里，位置由地图控件管。
 * 地点标记对准的是下边正中间的尖端，锚点设成 (0.5, 1)，选中前后占的大小一样；
 * 合并的数字和我的位置对准正中心，锚点是 (0.5, 0.5)
 */
export function MapMarker(props: MapMarkerProps) {
  switch (props.type) {
    case "me":
      return <Me testID={props.testID} />;
    case "cluster":
      return <Cluster {...props} />;
    default:
      return <Place {...props} />;
  }
}

function Place({
  icon,
  label,
  selected = false,
  onPress,
  testID,
}: PlaceProps & { testID?: string }) {
  const { mounted, progress } = usePresence(selected);
  // 两个一起放大，图标始终重合，看起来只是换了颜色。大的完全盖住以后，小的才藏起来，中间不会透出地图
  const small = useAnimatedStyle(() => ({
    opacity: progress.get() === 1 ? 0 : 1,
    transform: [{ scale: 1 + progress.get() * (GROWTH - 1) }],
  }));
  const large = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ scale: (1 + progress.get() * (GROWTH - 1)) / GROWTH }],
  }));
  const { width, height } = PINS.selected;
  const area = selected ? { width, height } : { width: TOUCH, height: TOUCH };
  const pin = (
    <>
      <Animated.View style={[{ transformOrigin: "bottom" }, small]}>
        <Pin look="place" icon={icon} />
      </Animated.View>
      {mounted && (
        <Animated.View
          style={[{ position: "absolute", bottom: 0, transformOrigin: "bottom" }, large]}
        >
          <Pin look="selected" icon={icon} />
        </Animated.View>
      )}
    </>
  );

  return (
    // 一直占选中时的大小，放大时尖端不会挪；多出来的地方不挡住旁边的标记
    <View
      pointerEvents={onPress ? "box-none" : "none"}
      style={{ width, height }}
      className="items-center justify-end"
    >
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityState={{ selected }}
          onPress={onPress}
          testID={testID}
          style={area}
          className="items-center justify-end"
        >
          {pin}
        </Pressable>
      ) : (
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={label}
          testID={testID}
          style={area}
          className="items-center justify-end"
        >
          {pin}
        </View>
      )}
    </View>
  );
}

function Pin({ look, icon: Icon }: { look: keyof typeof PINS; icon: IconComponent }) {
  const { width, height, icon, fill, color } = PINS[look];
  const fillColor = useColor(fill);
  const iconColor = useColor(color);
  /** 水滴的圆头离边多远 */
  const edge = width / 40;
  return (
    <View style={{ width, height }}>
      {/* 影子只能加在方形和圆形上，所以垫一个和圆头一样大的圆 */}
      <View
        className="absolute rounded-soft-full shadow-soft-md"
        style={{ top: edge, left: edge, right: edge, height: width - edge * 2 }}
      />
      <View className="absolute inset-0">
        <Svg width={width} height={height} viewBox="0 0 40 48">
          <Path d={PIN} fill={fillColor} />
        </Svg>
      </View>
      <View style={{ height: width }} className="items-center justify-center">
        <Icon size={icon} color={iconColor} />
      </View>
    </View>
  );
}

function Cluster({ count, onPress, testID }: ClusterProps & { testID?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${count} 个地点`}
      accessibilityHint="点按放大地图"
      // 宽高 44，点按区域扩大到 48
      hitSlop={2}
      onPress={onPress}
      testID={testID}
    >
      <View className="min-h-11 min-w-11 items-center justify-center rounded-soft-full bg-soft-bg-raised px-2 shadow-soft-md">
        <Text className="text-soft-lg font-soft-bold text-soft-brand-text">{count}</Text>
      </View>
    </Pressable>
  );
}

function Me({ testID }: { testID?: string }) {
  return (
    <View
      pointerEvents="none"
      accessible
      accessibilityRole="image"
      accessibilityLabel="我的位置"
      testID={testID}
      className="h-18 w-18 items-center justify-center"
    >
      {/* 定位的精度范围 */}
      <View className="absolute inset-0 rounded-soft-full bg-soft-brand-solid opacity-16" />
      <View className="h-6 w-6 items-center justify-center rounded-soft-full bg-soft-control-knob shadow-soft-sm">
        <View className="h-4 w-4 rounded-soft-full bg-soft-brand-solid" />
      </View>
    </View>
  );
}
