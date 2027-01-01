import { type ReactNode, useEffect, useState } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { Button } from "@ui/mobile-soft/button";
import { MapPinIcon } from "@ui/mobile-soft/icons";
import { LocateButton, type LocateButtonState } from "../../components/locate-button";
import { MapMarker } from "../../components/map-marker";
import { MapView, type MapViewState } from "../../components/map-view";
import { move } from "@ui/mobile-soft/motion";
import { Overlay } from "@ui/mobile-soft/overlay";
import { PlaceCard } from "../../components/place-card";
import { SegmentedControl } from "@ui/mobile-soft/segmented-control";
import { Text } from "@ui/mobile-soft/text";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { BuildingIcon, HouseIcon, StarIcon } from "../../sample-icons";
import { SAMPLE_MAP, SampleMap } from "../../sample-map";
import { Section } from "../../section";

const STATES: { value: MapViewState; label: string }[] = [
  { value: "loaded", label: "已加载" },
  { value: "loading", label: "加载中" },
  { value: "error", label: "加载失败" },
];

const ME = { x: 400, y: 900 };
const PLACES = [
  { name: "滨江图书馆", address: "滨江路 18 号", icon: BuildingIcon, x: 400, y: 780 },
  { name: "社区中心", address: "江湾路 8 号", icon: HouseIcon, x: 290, y: 680 },
  { name: "滨江公园", address: "滨江路 26 号", icon: StarIcon, x: 510, y: 850 },
];

/** 把标记放到底图上的一点：地点标记对准尖端，其他的对准中心。大小要写出来，Android 上点按才有效 */
function At({ x, y, tip, children }: { x: number; y: number; tip?: boolean; children: ReactNode }) {
  return (
    <View
      pointerEvents="box-none"
      className={`absolute h-20 w-20 items-center ${tip ? "justify-end" : "justify-center"}`}
      style={{ left: x - 40, top: tip ? y - 80 : y - 40 }}
    >
      {children}
    </View>
  );
}

/** 全屏地图：能拖动，看地点或者选位置 */
function Page({ picking, onClose }: { picking: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const screen = useWindowDimensions();
  const home = { x: screen.width / 2 - ME.x, y: screen.height / 2 - ME.y };
  const x = useSharedValue(home.x);
  const y = useSharedValue(home.y);
  const start = useSharedValue(home);
  const lift = useSharedValue(0);
  const [place, setPlace] = useState<(typeof PLACES)[number] | null>(null);
  const [locate, setLocate] = useState<LocateButtonState>("active");
  const [moving, setMoving] = useState(false);
  const [spot, setSpot] = useState<number | null>(26);

  const grab = () => {
    setMoving(true);
    setSpot(null);
    setLocate("default");
    lift.set(move(1));
  };
  const settle = () => {
    setMoving(false);
    lift.set(move(0));
  };
  // 停下以后查 1.3 秒的地址；接着拖就重新算
  useEffect(() => {
    if (moving || spot !== null) return;
    const timer = setTimeout(() => setSpot(Math.round(-x.get() / 10)), 1300);
    return () => clearTimeout(timer);
  }, [moving, spot, x]);
  useEffect(() => {
    if (locate !== "loading") return;
    const timer = setTimeout(() => {
      x.set(move(home.x, "slow"));
      y.set(move(home.y, "slow"));
      setLocate("active");
      setSpot(26);
    }, 1200);
    return () => clearTimeout(timer);
  }, [locate, x, y, home.x, home.y]);

  const pan = usePanGesture({
    onActivate: () => {
      "worklet";
      start.set({ x: x.get(), y: y.get() });
      scheduleOnRN(grab);
    },
    onUpdate: (event) => {
      "worklet";
      const to = { x: start.get().x + event.translationX, y: start.get().y + event.translationY };
      x.set(Math.min(0, Math.max(screen.width - SAMPLE_MAP.width, to.x)));
      y.set(Math.min(0, Math.max(screen.height - SAMPLE_MAP.height, to.y)));
    },
    onDeactivate: () => {
      "worklet";
      scheduleOnRN(settle);
    },
  });
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() }],
  }));
  const raise = useAnimatedStyle(() => ({ transform: [{ translateY: lift.get() * -16 }] }));
  const ground = useAnimatedStyle(() => ({ opacity: lift.get() }));

  return (
    <View className="flex-1 bg-soft-bg-page">
      <MapView fullScreen className="absolute inset-0">
        <GestureDetector gesture={pan}>
          <Animated.View style={[SAMPLE_MAP, slide]}>
            <SampleMap area={`0 0 ${SAMPLE_MAP.width} ${SAMPLE_MAP.height}`} />
            {/* 点空白处取消选择 */}
            <Pressable
              accessible={false}
              importantForAccessibility="no"
              onPress={() => setPlace(null)}
              className="absolute inset-0"
            />
            <At {...ME}>
              <MapMarker type="me" />
            </At>
            {!picking && (
              <>
                <At x={250} y={960}>
                  <MapMarker type="cluster" count={12} />
                </At>
                {PLACES.map((each) => (
                  <At key={each.name} x={each.x} y={each.y} tip>
                    <MapMarker
                      icon={each.icon}
                      label={each.name}
                      selected={each === place}
                      onPress={() => setPlace(each)}
                    />
                  </At>
                ))}
              </>
            )}
          </Animated.View>
        </GestureDetector>
      </MapView>
      {picking && (
        <View pointerEvents="none" className="absolute inset-0">
          <Animated.View style={[StyleSheet.absoluteFill, ground]}>
            <View
              className="absolute h-2 w-4 rounded-soft-full bg-soft-bg-overlay"
              style={{ left: screen.width / 2 - 8, top: screen.height / 2 - 5 }}
            />
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, raise]}>
            <At x={screen.width / 2} y={screen.height / 2} tip>
              <MapMarker icon={MapPinIcon} label="选中的位置" selected />
            </At>
          </Animated.View>
        </View>
      )}
      <TopBar surface="image" leading={<TopBarBack onPress={onClose} />} />
      <View pointerEvents="box-none" className="flex-1 justify-end">
        <View
          pointerEvents="box-none"
          style={{ paddingBottom: insets.bottom + 8 }}
          className="gap-3 px-4"
        >
          <LocateButton state={locate} onPress={() => setLocate("loading")} className="self-end" />
          {picking ? (
            <PlaceCard
              title="滨江公园东门"
              description={`滨江路 ${spot} 号附近`}
              locating={spot === null}
              primary={{ label: "使用这个位置", onPress: onClose }}
            />
          ) : (
            place && (
              <PlaceCard
                title={place.name}
                description={place.address}
                distance="步行 6 分钟，450 米"
                secondary={{ label: "打电话" }}
                primary={{ label: "去这里", onPress: onClose }}
              />
            )
          )}
        </View>
      </View>
    </View>
  );
}

export function MapViewDemo() {
  const [state, setState] = useState<MapViewState>("loaded");
  const [page, setPage] = useState<"view" | "pick" | null>(null);
  const close = () => setPage(null);
  useEffect(() => {
    if (state !== "loading") return;
    const timer = setTimeout(() => setState("loaded"), 2500);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <>
      <Section title="地图">
        <SegmentedControl items={STATES} value={state} onValueChange={setState} />
        <Text className="text-soft-xs text-soft-text-secondary">
          小图，整块可以点；加载中停 2.5 秒，失败时点按重试
        </Text>
        <MapView
          state={state}
          onRetry={() => setState("loading")}
          onPress={() => setPage("view")}
          label="在地图上看滨江图书馆"
          testID="map-view"
        >
          <SampleMap />
        </MapView>
        <View className="flex-row gap-2">
          <Button
            variant="elevated"
            size="sm"
            label="全屏，看地点"
            onPress={() => setPage("view")}
          />
          <Button
            variant="elevated"
            size="sm"
            label="全屏，选位置"
            onPress={() => setPage("pick")}
          />
        </View>
      </Section>
      <Overlay visible={page !== null} onDismiss={close}>
        {() => page && <Page key={page} picking={page === "pick"} onClose={close} />}
      </Overlay>
    </>
  );
}
