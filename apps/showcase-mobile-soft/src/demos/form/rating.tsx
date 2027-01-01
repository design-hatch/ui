import { useState } from "react";
import { View } from "react-native";
import { Rating } from "@ui/mobile-soft/rating";
import { Text } from "@ui/mobile-soft/text";
import { RatingSummary } from "../../components/rating-summary";
import { Section } from "../../section";

export function RatingDemo() {
  const [value, setValue] = useState(0);
  return (
    <Section title="评分">
      <View className="flex-row flex-wrap items-center gap-x-3">
        <Rating value={value} onValueChange={setValue} testID="rating" />
        <Text className="text-soft-md text-soft-text-secondary">
          {value > 0 ? `${value} 分` : "点星星打分"}
        </Text>
      </View>
      <View className="items-center gap-1">
        <Rating value={value} onValueChange={setValue} />
        <Text className="text-soft-md text-soft-text-secondary">放在居中的一栏里也居中</Text>
      </View>
      {/* 只展示分数的是应用自己拼的，用的是 icons 里的 StarIcon */}
      <View className="flex-row flex-wrap items-center gap-4">
        <RatingSummary score={4.6} description="128 条评价" />
        <RatingSummary score={5} />
      </View>
    </Section>
  );
}
