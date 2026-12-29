import { useState } from "react";
import { View } from "react-native";
import { Rating, RatingSummary } from "@/components/ui/rating";
import { Text } from "@/components/ui/text";
import { Section } from "../../section";

export function RatingDemo() {
  const [value, setValue] = useState(0);
  return (
    <Section title="评分">
      <View className="flex-row flex-wrap items-center gap-x-3">
        <Rating label="评分" value={value} onValueChange={setValue} testID="rating" />
        <Text className="text-ui-md text-ui-text-secondary">
          {value > 0 ? `${value} 分` : "点星星打分"}
        </Text>
      </View>
      <View className="items-center gap-1">
        <Rating label="居中的评分" value={value} onValueChange={setValue} />
        <Text className="text-ui-md text-ui-text-secondary">放在居中的一栏里也居中</Text>
      </View>
      <View className="flex-row flex-wrap items-center gap-4">
        <RatingSummary score={4.6} description="128 条评价" />
        <RatingSummary score={5} />
      </View>
    </Section>
  );
}
