import { useState } from "react";
import { View } from "react-native";
import { Card } from "@ui/mobile-soft/card";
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
    </Section>
  );
}
