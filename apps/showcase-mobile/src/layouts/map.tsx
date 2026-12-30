import { Fragment, useEffect, useRef, useState } from "react";
import { Platform, View } from "react-native";
import { useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MapSheet } from "@ui/mobile-soft/bottom-sheet";
import { Button } from "@ui/mobile-soft/button";
import { Divider } from "@ui/mobile-soft/divider";
import { MapPinIcon } from "@ui/mobile-soft/icons";
import type { IconComponent } from "@ui/mobile-soft/lib";
import { ListItem } from "@ui/mobile-soft/list";
import { MapMarker } from "@ui/mobile-soft/map-marker";
import { PermissionNotice } from "@ui/mobile-soft/permission-notice";
import { PermissionSheet } from "@ui/mobile-soft/permission-sheet";
import { PlaceCard } from "@ui/mobile-soft/place-card";
import { Text } from "@ui/mobile-soft/text";
import { MapCanvas, type MapCanvasHandle, MapPoint, type Spot } from "./map-canvas";
import { MAP_BAR, MapCard, MapLocateButton, MapSearchBar } from "./map-parts";
import { type Locate, useLocate } from "./use-locate";

export type Place = {
  id: string;
  spot: Spot;
  icon: IconComponent;
  name: string;
  address: string;
  /** 例如“步行 6 分钟，450 米” */
  distance: string;
  /** 列表里的一行说明，例如“营业中，步行 3 分钟” */
  summary: string;
  /** 例如“4.8 分” */
  rating: string;
};

/** 太密的地点合并成一个数字 */
export type Cluster = { spot: Spot; places: readonly Place[] };

/** 弹层停在一半时正好露出四行：一行 80，中间三条分割线 */
const FOUR_ROWS = 80 * 4 + 3;
/** 点了合并的数字，放大到几倍 */
const CLUSTER_ZOOM = 2;

export type MapPageProps = {
  /** 搜索框里的提示，例如“附近的咖啡馆” */
  placeholder: string;
  /** 打开时地图正中间是哪里 */
  center: Spot;
  places: readonly Place[];
  clusters?: readonly Cluster[];
  /** 传了就在下面用弹层列出全部地点，这是弹层的标题 */
  listTitle?: string;
  /** 有没有定位权限。还没问过时，点了定位按钮才问 */
  permission: "unasked" | "granted" | "denied";
  /** 我的位置，没有权限时不传 */
  me?: Spot;
  /** 打开时地图中间就是我的位置，定位按钮是选中的 */
  startAtMe?: boolean;
  /** 打开时就选中的地点 */
  startSelected?: string;
  /** 打开时就在说明为什么要定位，对照“申请定位”用 */
  startAsking?: boolean;
  onBack: () => void;
  onSearch: (text: string) => void;
  onLocate: Locate;
  /** 弹出系统授权框，返回有没有允许。结果也要改到 permission 上 */
  onRequestPermission: () => Promise<boolean>;
  onOpenSettings: () => void;
  onCall: (place: Place) => void;
  onGo: (place: Place) => void;
};

/** 设计稿“地图”：附近地点、查看地点、申请定位、没有定位权限 */
export function MapPage({
  placeholder,
  center,
  places,
  clusters = [],
  listTitle,
  permission,
  me,
  startAtMe,
  startSelected,
  startAsking = false,
  onBack,
  onSearch,
  onLocate,
  onRequestPermission,
  onOpenSettings,
  onCall,
  onGo,
}: MapPageProps) {
  const insets = useSafeAreaInsets();
  const map = useRef<MapCanvasHandle>(null);
  const top = insets.top + MAP_BAR;
  /** 弹层和卡片现在各露出多高 */
  const sheet = useSharedValue(0);
  const card = useSharedValue(0);
  const covered = () => ({ top, bottom: Math.max(sheet.get(), card.get(), insets.bottom) });

  const { state, locate, leave } = useLocate({
    onLocate,
    show: (spot) => map.current?.show(spot, covered()),
    startAtMe,
  });

  const all = [...places, ...clusters.flatMap((cluster) => cluster.places)];
  const [selectedId, setSelectedId] = useState(startSelected);
  const selected = all.find(({ id }) => id === selectedId);
  const [opened, setOpened] = useState<readonly Cluster[]>([]);

  // 选中以后，等量出卡片多高，再把标记移到露出部分的中间
  const [cardHeight, setCardHeight] = useState(0);
  const settled = useRef(startSelected);
  useEffect(() => {
    if (!selected || cardHeight === 0 || settled.current === selected.id) return;
    map.current?.show(selected.spot, { top, bottom: cardHeight });
  }, [selected?.id, cardHeight]);
  const select = (place: Place) => {
    settled.current = undefined;
    leave();
    setSelectedId(place.id);
  };

  const [asking, setAsking] = useState<"sheet" | "notice" | undefined>(
    startAsking ? "sheet" : undefined,
  );
  const [later, setLater] = useState(false);
  const request = async () => {
    const granted = await onRequestPermission().catch(() => false);
    setAsking(undefined);
    if (granted) await locate();
  };
  const press = () => {
    if (permission === "granted") void locate();
    else if (permission === "denied") onOpenSettings();
    // Android 不先弹说明，直接弹系统授权框，同时在上面显示用途
    else setAsking(Platform.OS === "android" ? "notice" : "sheet");
  };

  const marker = (place: Place) => (
    <MapPoint key={place.id} spot={place.spot} raised={place === selected}>
      <MapMarker
        icon={place.icon}
        label={place.name}
        selected={place === selected}
        onPress={() => select(place)}
      />
    </MapPoint>
  );

  return (
    <View className="flex-1">
      <MapCanvas ref={map} center={center} onDrag={leave} onPress={() => setSelectedId(undefined)}>
        {me && (
          <MapPoint spot={me} anchor="center">
            <MapMarker type="me" />
          </MapPoint>
        )}
        {places.map(marker)}
        {clusters.map((cluster, index) =>
          opened.includes(cluster) ? (
            cluster.places.map(marker)
          ) : (
            <Fragment key={index}>
              <MapPoint spot={cluster.spot} anchor="center">
                <MapMarker
                  type="cluster"
                  count={cluster.places.length}
                  onPress={() => {
                    leave();
                    setOpened([...opened, cluster]);
                    map.current?.show(cluster.spot, covered(), { zoom: CLUSTER_ZOOM });
                  }}
                />
              </MapPoint>
              {/* 从列表里选了合并着的地点，单独画出来 */}
              {cluster.places.filter((place) => place === selected).map(marker)}
            </Fragment>
          ),
        )}
      </MapCanvas>
      <MapSearchBar placeholder={placeholder} onBack={onBack} onSearch={onSearch} />
      <MapLocateButton
        sheet={sheet}
        card={card}
        state={permission === "denied" ? "denied" : state}
        onPress={press}
      />
      {listTitle !== undefined && (
        <MapSheet
          title={listTitle}
          half={FOUR_ROWS}
          // 全部展开时，搜索栏下面还放得下定位按钮
          top={top + 72}
          visible={!selected}
          height={sheet}
        >
          {all.map((place, index) => (
            <Fragment key={place.id}>
              {index > 0 && <Divider inset="inset-icon" />}
              <ListItem
                icon={place.icon}
                title={place.name}
                description={place.summary}
                value={place.rating}
                trailing={null}
                onPress={() => select(place)}
              />
            </Fragment>
          ))}
        </MapSheet>
      )}
      <MapCard
        visible={selected !== undefined || (permission === "denied" && !later)}
        height={card}
        onHeightChange={setCardHeight}
      >
        {selected ? (
          <PlaceCard
            title={selected.name}
            description={selected.address}
            distance={selected.distance}
            secondary={{ label: "打电话", onPress: () => onCall(selected) }}
            primary={{ label: "去这里", onPress: () => onGo(selected) }}
          />
        ) : (
          <TurnOnLocation onLater={() => setLater(true)} onOpenSettings={onOpenSettings} />
        )}
      </MapCard>

      <PermissionSheet
        visible={asking === "sheet"}
        onClose={() => setAsking(undefined)}
        icon={MapPinIcon}
        title="显示附近的内容，需要你的位置"
        description="位置只在使用时读取，不会分享给其他人。接下来系统会请你确认。"
        onContinue={request}
      />
      <PermissionNotice
        visible={asking === "notice"}
        onShown={request}
        icon={MapPinIcon}
        title="位置权限使用说明"
        description="用于显示附近的内容。不允许也能使用，可以直接搜索地点。"
      />
    </View>
  );
}

/** 没有定位权限时说清少了什么，不挡住地图 */
function TurnOnLocation({
  onLater,
  onOpenSettings,
}: {
  onLater: () => void;
  onOpenSettings: () => void;
}) {
  return (
    <View className="gap-4 rounded-soft-3xl bg-soft-bg-raised p-4 shadow-soft-md">
      <View className="gap-1">
        <Text
          accessibilityRole="header"
          className="text-soft-lg font-semibold text-soft-text-primary"
        >
          打开定位，看看附近有什么
        </Text>
        <Text className="text-soft-md text-soft-text-secondary">
          现在显示的是城市中心，也可以直接搜索地点。
        </Text>
      </View>
      <View className="flex-row gap-3">
        <Button variant="secondary" label="以后再说" onPress={onLater} className="flex-1" />
        <Button label="去设置" onPress={onOpenSettings} className="flex-1" />
      </View>
    </View>
  );
}
