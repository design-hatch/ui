import { useState } from "react";
import { View } from "react-native";
import { Card, CardFrame } from "@ui/mobile-soft/card";
import { Text } from "@ui/mobile-soft/text";
import { toast } from "@ui/mobile-soft/toast";
import { BookmarkIcon } from "../../../sample-icons";
import { BROKEN_IMAGE, SAMPLE_IMAGE } from "../../../sample-image";
import { Section } from "../../../section";

const DESCRIPTION = "用一两句话说明内容，最多显示两行。";

export function CardDemo() {
  const [selected, setSelected] = useState("media");
  const bookmark = {
    icon: BookmarkIcon,
    label: "收藏",
    onPress: () => toast.text("点了收藏"),
  };
  return (
    <Section title="卡片">
      <Card
        title="卡片标题"
        description={DESCRIPTION}
        meta="3 天前"
        action={bookmark}
        selected={selected === "basic"}
        onPress={() => setSelected("basic")}
        testID="card-basic"
      />
      <Card
        image={SAMPLE_IMAGE}
        title="点卡片可以选中"
        description={DESCRIPTION}
        meta="3 天前"
        action={bookmark}
        selected={selected === "media"}
        onPress={() => setSelected("media")}
        testID="card-media"
      />
      <Card
        image={BROKEN_IMAGE}
        tag="标签"
        title="带标签，图片加载不了"
        description="说明写得很长的时候，只显示前面两行，后面的用省略号代替。要看完整的内容，就点开卡片，在里面慢慢看。这一句是故意多写的，屏幕宽一些也放不下。"
        meta="昨天"
        onPress={() => toast.text("点了卡片")}
      />
      <View className="flex-row gap-3">
        <Card
          className="flex-1"
          image={SAMPLE_IMAGE}
          imageHeight={132}
          title="两张一行"
          meta="48 张"
        />
        <Card className="flex-1" image={null} imageHeight={132} title="图片还没到" meta="26 张" />
      </View>
      {/* 用外框拼：内容和最下面一行自己放 */}
      <CardFrame
        action={bookmark}
        onPress={() => toast.text("点了卡片")}
        footer={
          <>
            <Text className="text-soft-lg font-soft-semibold text-soft-brand-text">¥128</Text>
            <Text className="text-soft-xs text-soft-text-secondary">起</Text>
          </>
        }
        testID="card-frame"
      >
        <Text className="text-soft-lg font-soft-semibold text-soft-text-primary">自己拼的卡片</Text>
        <Text className="text-soft-md text-soft-text-secondary">最下面一行放价格。</Text>
      </CardFrame>
    </Section>
  );
}
