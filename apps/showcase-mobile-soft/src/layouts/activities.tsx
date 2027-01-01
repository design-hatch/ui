import { useState } from "react";
import { type ImageSourcePropType, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomSheet } from "@ui/mobile-soft/bottom-sheet";
import { Chip } from "@ui/mobile-soft/chip";
import { FadeLayer } from "@ui/mobile-soft/fade-layer";
import { FilterDropdown } from "@ui/mobile-soft/filter-dropdown";
import { IconButton } from "@ui/mobile-soft/icon-button";
import { ChipGroup } from "../components/chip-group";
import { PhotoCard } from "../components/photo-card";
import { Slider } from "@ui/mobile-soft/slider";
import { Switch } from "@ui/mobile-soft/switch";
import { Text } from "@ui/mobile-soft/text";
import { TopBar, TopBarBack } from "@ui/mobile-soft/top-bar";
import { useScrolled } from "@ui/base-native/scrolled";
import { useSides } from "@ui/mobile-soft/use-sides";
import { OptionRow } from "@ui/mobile-soft/option-row";
import { Button } from "@ui/mobile-soft/button";
import { CheckIcon } from "@ui/mobile-soft/icons";
import { useColor } from "@ui/mobile-soft/lib";
import { TextButton } from "@ui/mobile-soft/text-button";
import { MapIcon, SlidersHorizontalIcon } from "../sample-icons";

export type Activity = {
  image: ImageSourcePropType;
  title: string;
  description: string;
  tag: string;
  meta: string;
};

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

/** 什么条件都没选 */
export const NO_FILTER: ActivityFilter = {
  sort: "离我最近",
  date: "不限",
  periods: [],
  kinds: [],
  distance: 3,
  free: false,
  kids: false,
};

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
  const checkColor = useColor("brand-text");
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
  const see = `查看 ${countResults(draft)} 个结果`;

  const dropped = open === "sort" || open === "time";
  const used = countOf(filter);
  const dates = DATES.map((date) => (
    <Chip key={date} label={date} selected={draft.date === date} onPress={() => change({ date })} />
  ));
  return (
    <View className="flex-1 bg-soft-bg-page">
      {/* 展开下拉时，顶部栏和筛选条换成面板的底色，连成一块 */}
      <View className="z-10">
        <FadeLayer visible={dropped} className="bg-soft-bg-raised" />
        <TopBar
          title="附近活动"
          scrolled={scrolled && !dropped}
          leading={onBack && <TopBarBack onPress={onBack} />}
          trailing={<IconButton icon={MapIcon} onPress={onOpenMap} />}
          footer={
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
          }
        />
      </View>
      <View className="flex-1">
        <ScrollView
          onScroll={onScroll}
          contentContainerStyle={{
            ...sides,
            gap: 12,
            paddingTop: 16,
            paddingBottom: insets.bottom + 16,
          }}
        >
          <Text className="text-soft-md text-soft-text-secondary">
            {countResults(filter)} 个结果
          </Text>
          {activities.map((activity) => (
            <PhotoCard key={activity.title} {...activity} onPress={() => onOpen(activity)} />
          ))}
        </ScrollView>
        <FilterDropdown
          visible={dropped}
          onClose={close}
          footer={
            open === "time" && (
              <>
                <Button
                  variant="secondary"
                  label="重置"
                  onPress={() => change({ date: NO_FILTER.date, periods: NO_FILTER.periods })}
                  className="min-w-22"
                />
                <Button label={see} onPress={apply} className="flex-1" />
              </>
            )
          }
        >
          {open === "time" ? (
            <View className="gap-5 pt-1">
              <ChipGroup title="日期">{dates}</ChipGroup>
              <ChipGroup title="时段">
                {PERIODS.map((period) => (
                  <Chip
                    key={period}
                    label={period}
                    selected={draft.periods.includes(period)}
                    onPress={() => change({ periods: toggle(draft.periods, period) })}
                  />
                ))}
              </ChipGroup>
            </View>
          ) : (
            SORTS.map((sort) => (
              <OptionRow
                key={sort}
                selected={filter.sort === sort}
                trailing={filter.sort === sort && <CheckIcon size={20} color={checkColor} />}
                onPress={() => {
                  onFilterChange({ ...filter, sort });
                  close();
                }}
              >
                {sort}
              </OptionRow>
            ))
          )}
        </FilterDropdown>
      </View>
      <BottomSheet
        visible={open === "panel"}
        onClose={close}
        title="筛选"
        // 只清掉条件，不关面板
        trailing={
          <TextButton
            size="lg"
            label="重置"
            className="min-h-soft-control-lg justify-center px-3"
            onPress={() => setDraft({ ...NO_FILTER, sort: filter.sort })}
          />
        }
        actions={<Button label={see} onPress={apply} />}
      >
        <View className="gap-5">
          <ChipGroup title="时间">{dates}</ChipGroup>
          <ChipGroup title="类型">
            {KINDS.map((kind) => (
              <Chip
                key={kind}
                label={kind}
                selected={draft.kinds.includes(kind)}
                onPress={() => change({ kinds: toggle(draft.kinds, kind) })}
              />
            ))}
          </ChipGroup>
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
            <Text className="shrink text-soft-lg font-semibold text-soft-text-primary">
              只看免费
            </Text>
            <Switch value={draft.free} onValueChange={(free) => change({ free })} />
          </View>
        </View>
      </BottomSheet>
    </View>
  );
}
