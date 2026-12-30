import { type ReactNode, useState } from "react";
import { View } from "react-native";
import { Calendar, type CalendarRange, DayCell, type DayState } from "@ui/mobile-soft/calendar";
import { addDays, dayNumber, formatDay } from "@ui/mobile-soft/date";
import { QuickDate } from "@ui/mobile-soft/quick-date";
import { Text } from "@ui/mobile-soft/text";
import { Section } from "../../../section";

const STATES: [string, DayState, boolean?][] = [
  ["默认", "default"],
  ["今天", "default", true],
  ["选中", "selected"],
  ["开始", "range-start"],
  ["范围内", "in-range"],
  ["结束", "range-end"],
  ["禁用", "disabled"],
  ["非本月", "outside"],
];

function Note({ children }: { children: ReactNode }) {
  return <Text className="text-soft-xs text-soft-text-secondary">{children}</Text>;
}

export function CalendarDemo() {
  const today = new Date();
  const [day, setDay] = useState<Date | undefined>(() => addDays(new Date(), 1));
  const [range, setRange] = useState<CalendarRange>();
  // 差三天，看得出今天跟着传进来的走
  const server = addDays(today, 3);
  return (
    <Section title="日历">
      <View className="flex-row">
        {STATES.map(([name, state, isToday]) => (
          <View key={name} className="flex-1 gap-1">
            <View className="items-center">
              <Note>{name}</Note>
            </View>
            <View className="h-11">
              <DayCell day={today} state={state} today={isToday} onPress={() => {}} />
            </View>
          </View>
        ))}
      </View>

      <Note>单选，配合快选日期。昨天以前不能选</Note>
      <View className="flex-row gap-2">
        {[0, 1, 2, 9].map((after) => {
          const date = addDays(today, after);
          return (
            <QuickDate
              key={after}
              label={["今天", "明天", "后天"][after] ?? `${after} 天后`}
              date={`${date.getDate()}日`}
              selected={day && dayNumber(day) === dayNumber(date)}
              onPress={() => setDay(date)}
              className="flex-1"
            />
          );
        })}
      </View>
      <Calendar min={today} value={day} onValueChange={setDay} testID="calendar-single" />

      <Note>
        {range
          ? `范围：${formatDay(range.start)}至${range.end ? formatDay(range.end) : "……"}`
          : "范围：先点开始，再点结束"}
        。每月 13 日禁用
      </Note>
      <Calendar
        mode="range"
        value={range}
        onValueChange={setRange}
        isDisabled={(date) => date.getDate() === 13}
        testID="calendar-range"
      />

      <Note>{`今天以服务器为准：${formatDay(server)}`}</Note>
      <Calendar today={server} min={server} testID="calendar-today" />
    </Section>
  );
}
