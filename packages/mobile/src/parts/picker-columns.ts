/*
 * 选择器每一列有哪些选项、滚动以后怎么变、点确定交出什么。
 *
 * 只有计算，不含界面，test/ 里直接测。滚轮怎么滚在 wheel.ts。
 */

import { addDays, dayNumber, formatDay, snapMinutes } from "@ui/base-native/date";

export type PickerOption = {
  /** 选中后交出去的值，同一级里不能重复 */
  value: string;
  /** 滚轮上显示的文字 */
  label: string;
};

/** 有上下级的选项，最多三级。每一支的级数要一样 */
export type PickerNode = PickerOption & {
  /** 下一级的选项，最后一级没有 */
  children?: readonly PickerNode[];
};

export type PickerTime = {
  /** 几时，0 到 23 */
  hour: number;
  /** 几分，0 到 59 */
  minute: number;
};

type MinuteStep = {
  /** 几分钟一格，要能整除 60。默认 5，需要精确到分时改成 1 */
  minuteStep?: number;
};

type ListSource = {
  /** 从一列选项里选一个 */
  type: "list";
  /** 选项，按显示的顺序排 */
  options: readonly PickerOption[];
  /** 没选过不用传，停在第一项 */
  value?: string;
  /** 点确定时调用，参数是选中那一项的 value */
  onConfirm: (value: string) => void;
};

type TimeSource = MinuteStep & {
  /** 选几时几分 */
  type: "time";
  /** 没选过不用传，停在现在的时间 */
  value?: PickerTime;
  /** 现在的时间，默认用手机上的。手机时间不准、以服务器为准时传 */
  now?: Date;
  /** 点确定时调用，参数是选好的时间 */
  onConfirm: (value: PickerTime) => void;
};

type DateTimeSource = MinuteStep & {
  /** 日期和时间一起选 */
  type: "datetime";
  /** 没选过不用传，停在现在的时间 */
  value?: Date;
  /** 现在的时间，默认用手机上的。手机时间不准、以服务器为准时传 */
  now?: Date;
  /** 能选的范围，滚到外面会自己退回来。默认从今天零点起，一年以内；日期上不写年份，更长的先用日历选日期 */
  min?: Date;
  /** 最晚能选到什么时候，默认见 min */
  max?: Date;
  /** 点确定时调用，参数是选好的日期和时间 */
  onConfirm: (value: Date) => void;
};

type CascadeSource = {
  /** 一级一级往下选，例如省、市、区 */
  type: "cascade";
  /** 第一级的选项，下一级写在每一项的 children 里 */
  options: readonly PickerNode[];
  /** 从上级到下级，每一级选了哪个 */
  value?: readonly string[];
  /** 点确定时调用，参数是从上级到下级选中的 value */
  onConfirm: (value: string[]) => void;
};

/** 选什么：单列、时间、日期和时间、几级联动 */
export type PickerSource = ListSource | TimeSource | DateTimeSource | CascadeSource;

export type PickerColumn<Draft> = {
  /** 用作 key。变了就整列重来：上一级换了，后面的从第一项开始 */
  id: string;
  /**
   * 是哪一种列，宽度、名称和单位由组件按它定
   *
   * - `option`：一列普通的选项
   * - `day`：日期
   * - `hour`：小时
   * - `minute`：分钟
   * - `level`：多级选项里的一级
   */
  kind: "option" | "day" | "hour" | "minute" | "level";
  /** 这一列每一项显示的文字 */
  items: readonly string[];
  /** 停在第几项 */
  index: number;
  /** 滚到第几项以后，整个选择器变成什么样 */
  pick: (index: number) => Draft;
};

/** 一种选择器：从哪里开始，每一列是什么，点确定交出什么。Draft 是滚到哪里的记录 */
type Machine<Draft> = {
  /** 打开时从哪里开始 */
  start: () => Draft;
  /** 滚到现在这样时，每一列是什么 */
  columns: (draft: Draft) => PickerColumn<Draft>[];
  /** 点确定时交出结果 */
  confirm: (draft: Draft) => void;
};

/** 滚到哪里的记录，只在选择器里面传来传去，不用看里面是什么 */
export type PickerDraft = number | PickerTime | Date | readonly string[];

function listMachine({ options, value, onConfirm }: ListSource): Machine<number> {
  return {
    start: () =>
      Math.max(
        0,
        options.findIndex((option) => option.value === value),
      ),
    columns: (index) => [
      {
        id: "option",
        kind: "option",
        items: options.map((option) => option.label),
        index,
        pick: (next) => next,
      },
    ],
    confirm: (index) => {
      const option = options[index];
      if (option) onConfirm(option.value);
    },
  };
}

/** 从 0 开始，每隔 step 一个，写成两位数 */
function twoDigits(end: number, step = 1): string[] {
  return Array.from({ length: end / step }, (_, index) => String(index * step).padStart(2, "0"));
}

/** 小时和分钟两列，时间、日期和时间都用 */
function timeColumns<Draft>(
  { hour, minute }: PickerTime,
  step: number,
  pick: (time: PickerTime) => Draft,
): PickerColumn<Draft>[] {
  return [
    {
      id: "hour",
      kind: "hour",
      items: twoDigits(24),
      index: hour,
      pick: (index) => pick({ hour: index, minute }),
    },
    {
      id: "minute",
      kind: "minute",
      items: twoDigits(60, step),
      index: minute / step,
      pick: (index) => pick({ hour, minute: index * step }),
    },
  ];
}

function timeOf(date: Date): PickerTime {
  return { hour: date.getHours(), minute: date.getMinutes() };
}

function timeMachine({
  value,
  now = new Date(),
  minuteStep = 5,
  onConfirm,
}: TimeSource): Machine<PickerTime> {
  return {
    start: () =>
      value
        ? { hour: value.hour, minute: value.minute - (value.minute % minuteStep) }
        : timeOf(snapMinutes(now, minuteStep, true)),
    columns: (time) => timeColumns(time, minuteStep, (next) => next),
    confirm: onConfirm,
  };
}

function dateTimeMachine(
  {
    value,
    now = new Date(),
    min = addDays(now, 0),
    max = new Date(min.getFullYear() + 1, min.getMonth(), min.getDate(), 0, -1),
    minuteStep = 5,
    onConfirm,
  }: DateTimeSource,
  today: string,
): Machine<Date> {
  const inRange = (date: Date) =>
    date < min
      ? snapMinutes(min, minuteStep, true)
      : date > max
        ? snapMinutes(max, minuteStep)
        : date;
  const change = (day: Date, { hour, minute }: PickerTime) =>
    inRange(new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute));
  return {
    start: () =>
      inRange(value ? snapMinutes(value, minuteStep) : snapMinutes(now, minuteStep, true)),
    columns: (date) => {
      const days = Array.from({ length: dayNumber(max) - dayNumber(min) + 1 }, (_, index) =>
        addDays(min, index),
      );
      return [
        {
          id: "day",
          kind: "day",
          // 一天挨着一天，看得出是哪一年，不写年份才放得下
          items: days.map((day) =>
            dayNumber(day) === dayNumber(now) ? today : formatDay(day, day),
          ),
          index: dayNumber(date) - dayNumber(min),
          pick: (index) => change(days[index] ?? date, timeOf(date)),
        },
        ...timeColumns(timeOf(date), minuteStep, (time) => change(date, time)),
      ];
    },
    confirm: onConfirm,
  };
}

/** 顺着选中的一级一级往下找；没选或者找不到的，停在第一项 */
function levelsOf(options: readonly PickerNode[], path: readonly string[]) {
  const levels: { options: readonly PickerNode[]; index: number; value: string }[] = [];
  let rest: readonly PickerNode[] | undefined = options;
  while (rest?.length) {
    const wanted = path[levels.length];
    const found = rest.findIndex((option) => option.value === wanted);
    const index = Math.max(0, found);
    const node: PickerNode | undefined = rest[index];
    if (!node) break;
    levels.push({ options: rest, index, value: node.value });
    rest = node.children;
  }
  return levels;
}

function cascadeMachine({
  options,
  value = [],
  onConfirm,
}: CascadeSource): Machine<readonly string[]> {
  return {
    start: () => value,
    columns: (path) => {
      const levels = levelsOf(options, path);
      const chosen = levels.map((level) => level.value);
      return levels.map((level, depth) => ({
        id: ["level", depth, ...chosen.slice(0, depth)].join("/"),
        kind: "level",
        items: level.options.map((option) => option.label),
        index: level.index,
        pick: (index) => {
          const next = level.options[index];
          return next ? [...chosen.slice(0, depth), next.value] : path;
        },
      }));
    },
    confirm: (path) => onConfirm(levelsOf(options, path).map((level) => level.value)),
  };
}

/** 按 source 的种类挑一种。同一个选择器的种类不变，所以 start 给出的记录一定配得上 */
export function pickerMachine(source: PickerSource, today: string): Machine<PickerDraft> {
  const machine =
    source.type === "list"
      ? listMachine(source)
      : source.type === "time"
        ? timeMachine(source)
        : source.type === "datetime"
          ? dateTimeMachine(source, today)
          : cascadeMachine(source);
  return machine as unknown as Machine<PickerDraft>;
}
