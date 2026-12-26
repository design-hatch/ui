import { useState } from "react";
import { type ImageSourcePropType, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Chip } from "@/components/ui/chip";
import { FadeLayer } from "@/components/ui/fade-layer";
import { FilterDropdown, FilterGroup, FilterOption } from "@/components/ui/filter-dropdown";
import { PhotoCard } from "@/components/ui/photo-card";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";
import { TopBar } from "@/components/ui/top-bar";
import { useScrolled } from "@/components/ui/use-scrolled";
import { useSides } from "@/components/ui/use-sides";
import { MapIcon, SlidersHorizontalIcon } from "../sample-icons";

export type Activity = {
  image: ImageSourcePropType;
  title: string;
  description: string;
  tag: string;
  meta: string;
};

export const ACTIVITIES: readonly Activity[] = [
  {
    image: require("../../assets/photos/winter-market.jpg"),
    title: "江边的冬日市集",
    description: "滨江公园南门，步行 6 分钟",
    tag: "免费",
    meta: "12月26日 09:00",
  },
  {
    image: require("../../assets/photos/pottery-wheel.jpg"),
    title: "亲子陶艺体验",
    description: "社区活动中心，步行 9 分钟",
    tag: "名额少",
    meta: "12月26日 14:00",
  },
  {
    image: require("../../assets/photos/evening-run.jpg"),
    title: "城市夜跑 5 公里",
    description: "体育馆西门，步行 12 分钟",
    tag: "免费",
    meta: "12月26日 19:30",
  },
  {
    image: require("../../assets/photos/old-town.jpg"),
    title: "老城区散步",
    description: "老街路口集合，步行 15 分钟",
    tag: "免费",
    meta: "12月27日 15:00",
  },
];

const SORTS = ["离我最近", "时间最早", "最新发布", "评分最高"] as const;
const DATES = ["不限", "今天", "明天", "本周末", "下周"] as const;
const PERIODS = ["上午", "下午", "晚上"] as const;
const KINDS = ["户外", "手作", "展览", "亲子", "运动"] as const;

export type ActivityFilter = {
  sort: (typeof SORTS)[number];
  date: (typeof DATES)[number];
  /** 空的就是不限 */
  periods: readonly (typeof PERIODS)[number][];
  /** 空的就是不限 */
  kinds: readonly (typeof KINDS)[number][];
  /** 几公里以内 */
  distance: number;
  free: boolean;
  /** 可以带孩子 */
  kids: boolean;
};

const NO_FILTER: ActivityFilter = {
  sort: "离我最近",
  date: "不限",
  periods: [],
  kinds: [],
  distance: 3,
  free: false,
  kids: false,
};

/** 设计稿里已经选好的条件 */
export const SAMPLE_FILTER: ActivityFilter = { ...NO_FILTER, date: "本周末", kinds: ["户外"] };

/** 用了几个条件，写在“筛选”后面。排序不算 */
const countOf = (filter: ActivityFilter) =>
  [
    filter.date !== NO_FILTER.date,
    filter.periods.length > 0,
    filter.kinds.length > 0,
    filter.distance !== NO_FILTER.distance,
    filter.free,
    filter.kids,
  ].filter(Boolean).length;

const toggle = <Value,>(all: readonly Value[], value: Value) =>
  all.includes(value) ? all.filter((other) => other !== value) : [...all, value];

export type ActivitiesPageProps = {
  activities: readonly Activity[];
  filter: ActivityFilter;
  onFilterChange: (filter: ActivityFilter) => void;
  /** 换成这些条件会有几个结果，写在还没生效的按钮上 */
  countResults: (filter: ActivityFilter) => number;
  /** 打开时已经展开的：排序、时间的下拉，或者整个筛选面板 */
  startOpen?: "sort" | "time" | "panel";
  /** 打开时已经改了、还没生效的条件，和 startOpen 一起用 */
  startDraft?: Partial<ActivityFilter>;
  onBack?: () => void;
  onOpenMap: () => void;
  onOpen: (activity: Activity) => void;
};

/** 设计稿“筛选”：筛选条、单选下拉、多选下拉、筛选面板，改的是同一组条件 */
export function ActivitiesPage({
  activities,
  filter,
  onFilterChange,
  countResults,
  startOpen,
  startDraft,
  onBack,
  onOpenMap,
  onOpen,
}: ActivitiesPageProps) {
  const insets = useSafeAreaInsets();
  const sides = useSides(16);
  const { scrolled, onScroll } = useScrolled();
  const [open, setOpen] = useState(startOpen);
  // 多选和面板点了“查看”才生效，中途关掉就不算
  const [draft, setDraft] = useState<ActivityFilter>({ ...filter, ...startDraft });
  const change = (part: Partial<ActivityFilter>) => setDraft({ ...draft, ...part });

  const show = (name: typeof open) => {
    setDraft(filter);
    setOpen(open === name ? undefined : name);
  };
  const close = () => setOpen(undefined);
  const apply = () => {
    onFilterChange(draft);
    close();
  };
  const primary = { label: `查看 ${countResults(draft)} 个结果`, onPress: apply };

  const dropped = open === "sort" || open === "time";
  const used = countOf(filter);
  const dates = DATES.map((date) => (
    <Chip
      key={date}
      sunken
      label={date}
      selected={draft.date === date}
      onPress={() => change({ date })}
    />
  ));
  return (
    <View className="flex-1 bg-ui-bg-page">
      {/* 展开下拉时，顶部栏和筛选条换成面板的底色，连成一块 */}
      <View className="z-10">
        <FadeLayer visible={dropped} className="bg-ui-bg-raised" />
        <TopBar
          title="附近活动"
          scrolled={scrolled && !dropped}
          onBack={onBack}
          actions={[{ icon: MapIcon, label: "在地图上看", onPress: onOpenMap }]}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 8 }}
          >
            <Chip
              icon={SlidersHorizontalIcon}
              label={used > 0 ? `筛选 · ${used}` : "筛选"}
              selected={used > 0}
              sunken={dropped}
              onPress={() => show("panel")}
            />
            <Chip
              label={filter.sort}
              expanded={open === "sort"}
              sunken={dropped}
              onPress={() => show("sort")}
            />
            <Chip
              label={filter.date === "不限" ? "时间" : filter.date}
              expanded={open === "time"}
              sunken={dropped}
              onPress={() => show("time")}
            />
            <Chip
              label="免费"
              selected={filter.free}
              sunken={dropped}
              onPress={() => {
                close();
                onFilterChange({ ...filter, free: !filter.free });
              }}
            />
            <Chip
              label="可以带孩子"
              selected={filter.kids}
              sunken={dropped}
              onPress={() => {
                close();
                onFilterChange({ ...filter, kids: !filter.kids });
              }}
            />
          </ScrollView>
        </TopBar>
      </View>
      <View className="flex-1">
        <ScrollView
          // 展开下拉时，Android 读屏不念被盖住的列表
          importantForAccessibility={dropped ? "no-hide-descendants" : "auto"}
          onScroll={onScroll}
          contentContainerStyle={{
            ...sides,
            gap: 12,
            paddingTop: 16,
            paddingBottom: insets.bottom + 16,
          }}
        >
          <Text className="text-ui-md text-ui-text-secondary">{countResults(filter)} 个结果</Text>
          {activities.map((activity) => (
            <PhotoCard key={activity.title} {...activity} onPress={() => onOpen(activity)} />
          ))}
        </ScrollView>
        <FilterDropdown
          visible={dropped}
          onClose={close}
          {...(open === "time" && {
            primary,
            secondary: {
              label: "重置",
              onPress: () => change({ date: NO_FILTER.date, periods: NO_FILTER.periods }),
            },
          })}
        >
          {open === "time" ? (
            <>
              <FilterGroup title="日期">{dates}</FilterGroup>
              <FilterGroup title="时段">
                {PERIODS.map((period) => (
                  <Chip
                    key={period}
                    sunken
                    label={period}
                    selected={draft.periods.includes(period)}
                    onPress={() => change({ periods: toggle(draft.periods, period) })}
                  />
                ))}
              </FilterGroup>
            </>
          ) : (
            SORTS.map((sort) => (
              <FilterOption
                key={sort}
                label={sort}
                selected={filter.sort === sort}
                onPress={() => {
                  onFilterChange({ ...filter, sort });
                  close();
                }}
              />
            ))
          )}
        </FilterDropdown>
      </View>
      <BottomSheet
        visible={open === "panel"}
        onClose={close}
        title="筛选"
        // 只清掉条件，不关面板
        action={{ label: "重置", onPress: () => setDraft({ ...NO_FILTER, sort: filter.sort }) }}
        primary={primary}
      >
        <View className="gap-5">
          <FilterGroup title="时间">{dates}</FilterGroup>
          <FilterGroup title="类型">
            {KINDS.map((kind) => (
              <Chip
                key={kind}
                sunken
                label={kind}
                selected={draft.kinds.includes(kind)}
                onPress={() => change({ kinds: toggle(draft.kinds, kind) })}
              />
            ))}
          </FilterGroup>
          <Slider
            heading
            label="距离"
            min={1}
            max={6}
            value={draft.distance}
            onValueChange={(distance) => change({ distance })}
            formatValue={(distance) => `${distance} 公里以内`}
          />
          <View className="min-h-11 flex-row items-center justify-between gap-3">
            <Text className="shrink text-ui-lg font-semibold text-ui-text-primary">只看免费</Text>
            <Switch
              label="只看免费"
              value={draft.free}
              onValueChange={(free) => change({ free })}
            />
          </View>
        </View>
      </BottomSheet>
    </View>
  );
}
