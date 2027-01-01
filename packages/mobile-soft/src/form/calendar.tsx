import { type CalendarRange, type DayState, useCalendar } from "@ui/base-native/calendar";
import { formatDay, formatMonth } from "@ui/base-native/date";
import { usePackedPressable } from "@ui/base-native/packed-pressable";
import { Pressable, View } from "react-native";
import { FadeLayer } from "../common/fade-layer";
import { IconButton } from "../basic/icon-button";
import { ChevronLeftIcon, ChevronRightIcon } from "../common/icons";
import { cx } from "../common/lib";
import { PressLayer } from "../common/press-layer";
import { Text } from "../common/text";

const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];

export type { CalendarRange, DayState } from "@ui/base-native/calendar";

export type CalendarProps = {
  /** 最早和最晚能选哪天，外面的日子禁用，也翻不过去 */
  min?: Date;
  max?: Date;
  /** 单独禁用某些日子，例如已经约满的 */
  isDisabled?: (day: Date) => boolean;
  /** 今天是哪天，默认用手机上的。手机时间不准、以服务器为准时传 */
  today?: Date;
  /** 只用来排布 */
  className?: string;
  testID?: string;
} & (
  | {
      mode?: "single";
      value?: Date;
      /** 选中那天的零点，按手机的时区 */
      onValueChange?: (value: Date) => void;
    }
  | {
      /** 先点开始日，再点结束日；第三次点重新开始。中间有禁用的日子也算在里面 */
      mode: "range";
      value?: CalendarRange;
      onValueChange?: (value: CalendarRange) => void;
    }
);

/**
 * 翻月的两个按钮宽 32、隔 12，点按区域在正中间分开：相邻的一侧补 6，外侧补 10，仍然是 48 宽。
 * 改了按钮之间的 gap-3，这里要跟着改
 */
const PREVIOUS_SLOP = { top: 8, bottom: 8, left: 10, right: 6 };
const NEXT_SLOP = { top: 8, bottom: 8, left: 6, right: 10 };

/** 日历 Calendar：看着日期选一天或一段。value 从外面换到别的月份时会翻过去，例如点了日历上面应用自己放的快捷选项 */
export function Calendar(props: CalendarProps) {
  const { className, testID } = props;
  const calendar = useCalendar(props);
  const { month } = calendar;

  return (
    <View
      testID={testID}
      className={cx(
        "gap-1 rounded-soft-2xl bg-soft-bg-surface px-3.5 py-3 shadow-soft-sm",
        className,
      )}
    >
      <View className="min-h-11 flex-row items-center justify-between">
        <Text
          accessibilityRole="header"
          className="text-soft-lg font-soft-semibold text-soft-text-primary"
        >
          {formatMonth(month)}
        </Text>
        <View className="flex-row gap-3">
          <IconButton
            icon={ChevronLeftIcon}
            label="上个月"
            size="sm"
            hitSlop={PREVIOUS_SLOP}
            disabled={!calendar.canPrevious}
            onPress={() => calendar.turn(-1)}
          />
          <IconButton
            icon={ChevronRightIcon}
            label="下个月"
            size="sm"
            hitSlop={NEXT_SLOP}
            disabled={!calendar.canNext}
            onPress={() => calendar.turn(1)}
          />
        </View>
      </View>
      {/* 每一天都会念星期几，表头不用再念 */}
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className="flex-row"
      >
        {WEEKDAYS.map((name) => (
          <View key={name} className="min-h-7 flex-1 items-center justify-center">
            <Text className="text-soft-sm text-soft-text-secondary">{name}</Text>
          </View>
        ))}
      </View>
      {calendar.weeks.map((week) => (
        <View key={week[0]?.getTime()} className="flex-row">
          {week.map((day) => (
            <DayCell
              key={day.getTime()}
              day={day}
              state={calendar.stateOf(day)}
              today={calendar.isToday(day)}
              onPress={calendar.selectable(day) ? () => calendar.choose(day) : undefined}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

export type DayCellProps = {
  day: Date;
  state?: DayState;
  /** 下面加圆点 */
  today?: boolean;
  /** 不传就不能点 */
  onPress?: () => void;
};

/**
 * 一段日期的底色连成一条：开始和结束那天只铺半格。
 * 往右多盖半个点：格子的宽度除不尽时，两格之间会露出一条 1 像素的缝
 */
const BARS: Partial<Record<DayState, string>> = {
  "in-range": "left-0 -right-[0.5px]",
  "range-start": "left-1/2 -right-[0.5px]",
  "range-end": "left-0 right-1/2",
};

/** 一段日期，读屏念这天在哪里 */
const SPOKEN: Partial<Record<DayState, string>> = {
  "in-range": "在范围内",
  "range-start": "开始",
  "range-end": "结束",
};

function dayText(state: DayState, today: boolean): string {
  switch (state) {
    case "selected":
    case "range-start":
    case "range-end":
      return "font-soft-semibold text-soft-brand-on-solid";
    case "in-range":
      return "text-soft-brand-text";
    case "disabled":
      return "text-soft-text-disabled";
    case "outside":
      return "text-soft-text-tertiary";
    case "default":
      return today ? "font-soft-semibold text-soft-brand-text" : "text-soft-text-primary";
  }
}

/** 日历里的一天 DayCell，一行 7 个平分宽度 */
export function DayCell({ day, state = "default", today = false, onPress }: DayCellProps) {
  const filled = state === "selected" || state === "range-start" || state === "range-end";
  const bar = BARS[state];
  const cell = usePackedPressable({
    // 上面的标题已经写了哪一年，每一格不再念年份
    label: `${formatDay(day, day)}${today ? "，今天" : ""}`,
    selected: filled || state === "in-range",
    disabled: !onPress,
    value: SPOKEN[state],
    onPress,
  });
  return (
    // 两周之间隔 4，点按区域上下各占一半
    <Pressable {...cell.props} className="h-11 flex-1 justify-center">
      {({ pressed }) => (
        <View className="items-center">
          {bar && <View className={cx("absolute inset-y-0 bg-soft-brand-muted", bar)} />}
          {/* 屏幕窄、格子不到 40 宽时，圆跟着缩小。限制宽度的要单独一层，和长宽比写在一起会变成椭圆 */}
          <View className="w-full max-w-10">
            <View className="aspect-square items-center justify-center">
              <FadeLayer visible={filled} className="rounded-soft-full bg-soft-brand-solid" />
              <PressLayer pressed={pressed} className="rounded-soft-full" />
              <Text className={cx("text-soft-lg", dayText(state, today))}>{day.getDate()}</Text>
              {today && !filled && (
                <View
                  className={cx(
                    "absolute bottom-[3px] h-1 w-1 rounded-soft-full",
                    state === "disabled" ? "bg-soft-text-disabled" : "bg-soft-brand-text",
                  )}
                />
              )}
            </View>
          </View>
        </View>
      )}
    </Pressable>
  );
}
