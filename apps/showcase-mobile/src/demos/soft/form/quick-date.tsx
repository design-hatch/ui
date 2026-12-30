import { useState } from "react";
import { View } from "react-native";
import { QuickDate } from "@ui/mobile-soft/quick-date";
import { Section } from "../../../section";

const DAYS = [
  { label: "今天", date: "23日" },
  { label: "明天", date: "24日" },
  { label: "周六", date: "26日" },
  { label: "周日", date: "27日", disabled: true },
];

export function QuickDateDemo() {
  const [chosen, setChosen] = useState("26日");
  return (
    <Section title="快选日期">
      <View className="flex-row gap-2">
        {DAYS.map((day) => (
          <QuickDate
            key={day.date}
            {...day}
            selected={day.date === chosen}
            onPress={() => setChosen(day.date)}
            className="flex-1"
          />
        ))}
      </View>
    </Section>
  );
}
