import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MapPinIcon } from "@ui/mobile-soft/icons";
import { MapMarker } from "@ui/mobile-soft/map-marker";
import { move } from "@ui/mobile-soft/motion";
import { PlaceCard } from "@ui/mobile-soft/place-card";
import { MapCanvas, type MapCanvasHandle, MapPoint, type Spot } from "./map-canvas";
import { MAP_BAR, MapCard, MapLocateButton, MapSearchBar } from "./map-parts";
import { type Locate, useLocate } from "./use-locate";

/** 停下多久才去查地址，单位毫秒：手指还在找位置时不用每次都查 */
const PAUSE = 500;
/** 拖动时标记抬起多高 */
const LIFT = 16;
/** 选中的标记有多高，尖端在最下面 */
const PIN = 67;

export type Address = { name: string; address: string };

export type PickPlacePageProps = {
  /** 打开时标记对着哪里，那里是什么地方 */
  start: Spot;
  startAddress: Address;
  /** 打开时就在拖动中，对照“正在获取地址”用 */
  startDragging?: boolean;
  /** 我的位置，没有权限时不传 */
  me?: Spot;
  onBack: () => void;
  onSearch: (text: string) => void;
  onLocate: Locate;
  /** 查这一处的地址，没成功时返回原因 */
  onResolve: (spot: Spot) => Promise<Address | { failure: string }>;
  onPick: (spot: Spot, address: Address) => void;
};

/** 设计稿“地图”：选位置、正在获取地址。标记固定不动，拖动下面的地图来选 */
export function PickPlacePage({
  start,
  startAddress,
  startDragging = false,
  me,
  onBack,
  onSearch,
  onLocate,
  onResolve,
  onPick,
}: PickPlacePageProps) {
  const insets = useSafeAreaInsets();
  const map = useRef<MapCanvasHandle>(null);
  const card = useSharedValue(0);
  // 只用头一次量到的：地址有长有短，卡片变高时标记不能跟着挪
  const [bottom, setBottom] = useState<number>();
  const covered = { top: insets.top + MAP_BAR, bottom: bottom ?? 0 };
  useEffect(() => {
    if (bottom !== undefined) map.current?.show(start, covered, { animated: false });
  }, [bottom]);

  const [result, setResult] = useState<Address | { failure: string } | undefined>(
    startDragging ? undefined : startAddress,
  );
  /** 第几次查。又拖走了，晚到的结果就不要了 */
  const turn = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const resolve = async () => {
    const spot = map.current?.spotAt(covered);
    if (!spot) return;
    const mine = ++turn.current;
    setResult(undefined);
    const next = await onResolve(spot).catch(() => ({ failure: "没有查到这里的地址" }));
    if (mine === turn.current) setResult(next);
  };

  const lift = useSharedValue(startDragging ? 1 : 0);
  const pin = useAnimatedStyle(() => ({ transform: [{ translateY: -lift.get() * LIFT }] }));
  const landing = useAnimatedStyle(() => ({ opacity: lift.get() }));
  const pickUp = () => {
    clearTimeout(timer.current);
    turn.current++;
    setResult(undefined);
    lift.set(move(1));
  };

  const { state, locate, leave } = useLocate({
    onLocate,
    show: (spot) => {
      pickUp();
      map.current?.show(spot, covered);
    },
  });

  const failure = result && "failure" in result ? result.failure : undefined;
  const address = result && "name" in result ? result : undefined;
  return (
    <View className="flex-1">
      <MapCanvas
        ref={map}
        center={start}
        onDrag={() => {
          leave();
          pickUp();
        }}
        onStop={() => {
          lift.set(move(0));
          timer.current = setTimeout(resolve, PAUSE);
        }}
      >
        {me && (
          <MapPoint spot={me} anchor="center">
            <MapMarker type="me" />
          </MapPoint>
        )}
      </MapCanvas>
      {bottom !== undefined && (
        <View
          pointerEvents="none"
          className="absolute inset-x-0 items-center justify-center"
          style={covered}
        >
          <Animated.View style={landing}>
            {/* 宽 16、高 8 的椭圆，由圆压扁 */}
            <View
              className="h-4 w-4 rounded-soft-full bg-soft-bg-overlay"
              style={{ transform: [{ scaleY: 0.5 }] }}
            />
          </Animated.View>
          {/* 尖端对准正中间 */}
          <Animated.View style={[{ position: "absolute", marginTop: -PIN }, pin]}>
            <MapMarker icon={MapPinIcon} label={address?.name ?? "选中的位置"} selected />
          </Animated.View>
        </View>
      )}
      <MapSearchBar placeholder="搜索地点" onBack={onBack} onSearch={onSearch} />
      <MapLocateButton card={card} state={state} onPress={locate} />
      <MapCard visible height={card} onHeightChange={(height) => setBottom(bottom ?? height)}>
        <PlaceCard
          locating={result === undefined}
          title={failure ?? address?.name}
          description={failure ? "再试一次，或者换个地方" : address?.address}
          primary={
            failure
              ? { label: "重试", onPress: resolve }
              : {
                  label: "用这个位置",
                  onPress: () => {
                    const spot = map.current?.spotAt(covered);
                    if (spot && address) onPick(spot, address);
                  },
                }
          }
        />
      </MapCard>
    </View>
  );
}
