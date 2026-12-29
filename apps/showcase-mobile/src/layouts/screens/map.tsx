import { useState } from "react";
import { toast } from "@/components/ui/toast";
import { BookOpenIcon, CoffeeIcon, LibraryIcon, TreesIcon } from "../../sample-icons";
import { wait } from "../../samples/fake-load";
import { soon } from "../../soon";
import { type Cluster, MapPage, type MapPageProps, type Place } from "../map";
import type { Spot } from "../map-canvas";
import type { Screens } from "../names";
import { PickPlacePage, type PickPlacePageProps } from "../pick-place";

export const MAP: Screens<"地图"> = {
  地图_附近地点: ({ onBack }) => (
    <MapSample
      placeholder="附近的咖啡馆"
      listTitle="附近的咖啡馆"
      places={CAFES}
      clusters={[cluster(66, 322)]}
      sampleMe={at(182, 376)}
      startAtMe
      onBack={onBack}
    />
  ),
  地图_查看地点: ({ onBack }) => (
    <MapSample
      places={[
        { ...CORNER, spot: at(50, 262) },
        { ...BOOKSHOP, spot: at(282, 234) },
        { ...PARK, spot: at(252, 420) },
        { ...LIBRARY, spot: at(160, 335) },
      ]}
      clusters={[cluster(66, 474)]}
      sampleMe={at(182, 460)}
      startSelected={LIBRARY.id}
      onBack={onBack}
    />
  ),
  地图_选位置: ({ onBack }) => <PickSample onBack={onBack} />,
  地图_正在获取地址: ({ onBack }) => <PickSample startDragging onBack={onBack} />,
  地图_申请定位: ({ onBack }) => (
    <MapSample {...CITY} startPermission="unasked" startAsking onBack={onBack} />
  ),
  地图_没有定位权限: ({ onBack }) => (
    <MapSample {...CITY} startPermission="denied" onBack={onBack} />
  ),
};

/** 画板上的一点，换成底图上的坐标：画板从底图的 (320, 540) 画起 */
const at = (x: number, y: number): Spot => ({ x: 320 + x, y: 540 + y });
/** 画板的正中间 */
const CENTER = at(187.5, 406);

const cafe = (
  name: string,
  spot: Spot,
  address: string,
  hours: string,
  minutes: number,
  rating: string,
): Place => ({
  id: name,
  spot,
  icon: CoffeeIcon,
  name,
  address,
  distance: `步行 ${minutes} 分钟，${minutes * 75} 米`,
  summary: `${hours}，步行 ${minutes} 分钟`,
  rating: `${rating} 分`,
});

const CORNER = cafe("街角咖啡", at(252, 370), "滨江路 9 号", "营业中", 3, "4.8");
/** 弹层里先露出来的四行照抄设计稿 */
const CAFES: readonly Place[] = [
  CORNER,
  cafe("江边小馆", at(160, 280), "滨江路 31 号", "营业中", 6, "4.7"),
  cafe("旧书与咖啡", at(50, 262), "老街 5 号", "10:00 开门", 9, "4.9"),
  cafe("楼下咖啡铺", at(282, 234), "江湾路 2 号", "营业中", 11, "4.6"),
];

/** 合并着的 12 家，设计稿只画了数字 */
const MORE = [
  "巷口咖啡",
  "窗边咖啡",
  "河岸咖啡",
  "木门咖啡",
  "小院咖啡",
  "晨光咖啡",
  "渡口咖啡",
  "屋顶咖啡",
  "梧桐咖啡",
  "长椅咖啡",
  "半日咖啡",
  "老站咖啡",
];
/** x、y 是合并的数字在画板上的正中心，12 家排在它周围，放大后才分得开 */
const cluster = (x: number, y: number): Cluster => ({
  spot: at(x, y),
  places: MORE.map((name, index) =>
    cafe(
      name,
      at(x + ((index % 4) - 1.5) * 32, y + (Math.floor(index / 4) - 0.5) * 36),
      `老街 ${index * 4 + 12} 号`,
      index % 5 === 3 ? "10:00 开门" : "营业中",
      12 + index,
      (4.6 - index * 0.05).toFixed(1),
    ),
  ),
});

const LIBRARY: Place = {
  id: "滨江图书馆",
  spot: at(152, 316),
  icon: LibraryIcon,
  name: "滨江图书馆",
  address: "滨江路 18 号",
  distance: "步行 6 分钟，450 米",
  summary: "营业中，步行 6 分钟",
  rating: "4.9 分",
};
const BOOKSHOP: Place = {
  ...cafe("江湾书店", at(282, 264), "江湾路 11 号", "营业中", 8, "4.7"),
  icon: BookOpenIcon,
};
const PARK: Place = {
  ...cafe("滨江公园", at(252, 370), "滨江路 26 号", "全天开放", 5, "4.8"),
  icon: TreesIcon,
};
/** 还没有定位时显示的城市中心 */
const CITY = {
  places: [PARK, BOOKSHOP, LIBRARY],
  clusters: [cluster(92, 402)],
  sampleMe: at(182, 460),
};

/** 代替定位：等一会儿，给出画好的那一点 */
const locateAt = (me: Spot) => async () => {
  await wait(800);
  return me;
};

function MapSample({
  sampleMe,
  startPermission = "granted",
  ...page
}: {
  sampleMe: Spot;
  startPermission?: MapPageProps["permission"];
} & Pick<
  MapPageProps,
  "places" | "clusters" | "listTitle" | "startAtMe" | "startSelected" | "startAsking" | "onBack"
> & { placeholder?: string }) {
  const [permission, setPermission] = useState(startPermission);
  return (
    <MapPage
      placeholder="搜索地点"
      {...page}
      center={CENTER}
      permission={permission}
      me={permission === "granted" ? sampleMe : undefined}
      onSearch={soon}
      onLocate={locateAt(sampleMe)}
      onRequestPermission={async () => {
        toast.text("这里弹出系统授权框，示例当作允许了");
        await wait(800);
        setPermission("granted");
        return true;
      }}
      onOpenSettings={soon}
      onCall={soon}
      onGo={soon}
    />
  );
}

/** 江面从这里开始，那里查不到地址，用来看没成功的样子 */
const WATER = 650;

function PickSample({
  startDragging,
  onBack,
}: Pick<PickPlacePageProps, "startDragging" | "onBack">) {
  const me = at(96, 456);
  return (
    <PickPlacePage
      start={at(188, 373)}
      startAddress={{ name: "滨江公园东门", address: "滨江路 26 号附近" }}
      startDragging={startDragging}
      me={me}
      onBack={onBack}
      onSearch={soon}
      onLocate={locateAt(me)}
      onResolve={async ({ x, y }) => {
        await wait(800);
        if (x > WATER) return { failure: "这里是江面，没有地址" };
        const street = y < 900 ? "江湾路" : "滨江路";
        return { name: `${street}口`, address: `${street} ${Math.round(x / 10)} 号附近` };
      }}
      onPick={soon}
    />
  );
}
