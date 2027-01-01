import { useState } from "react";
import { View } from "react-native";
import { Button } from "@ui/mobile-soft/button";
import { Card } from "@ui/mobile-soft/card";
import { ImageFill } from "@ui/mobile-soft/image-fill";
import { Tag } from "@ui/mobile-soft/tag";
import { Text } from "@ui/mobile-soft/text";
import { toast } from "@ui/mobile-soft/toast";
import { CornerAction } from "../../components/picture-card";
import { BookmarkIcon } from "../../sample-icons";
import { BROKEN_IMAGE, SAMPLE_IMAGE } from "../../sample-image";
import { Section } from "../../section";

const DESCRIPTION = "用一两句话说明内容，最多显示两行。";

function Title({ children }: { children: string }) {
  return <Text className="text-soft-lg font-soft-semibold text-soft-text-primary">{children}</Text>;
}

function Body({ children }: { children: string }) {
  return (
    <Text numberOfLines={2} className="text-soft-md text-soft-text-secondary">
      {children}
    </Text>
  );
}

function Meta({ children }: { children: string }) {
  return <Text className="flex-1 text-soft-xs text-soft-text-secondary">{children}</Text>;
}

/** 卡片只是一块面板：上边、中间、最下面一行和右下角四个位置，放什么由使用方定 */
export function CardDemo() {
  const [selected, setSelected] = useState("media");
  const bookmark = (
    <CornerAction icon={BookmarkIcon} label="收藏" onPress={() => toast.text("点了收藏")} />
  );
  return (
    <Section title="卡片">
      <Card
        accessibilityLabel={`卡片标题，${DESCRIPTION}，3 天前`}
        footer={<Meta>3 天前</Meta>}
        actions={bookmark}
        selected={selected === "basic"}
        onPress={() => setSelected("basic")}
        testID="card-basic"
      >
        <Title>卡片标题</Title>
        <Body>{DESCRIPTION}</Body>
      </Card>
      <Card
        accessibilityLabel={`点卡片可以选中，${DESCRIPTION}，3 天前`}
        header={
          <View className="h-43">
            <ImageFill source={SAMPLE_IMAGE} />
          </View>
        }
        footer={<Meta>3 天前</Meta>}
        actions={bookmark}
        selected={selected === "media"}
        onPress={() => setSelected("media")}
        testID="card-media"
      >
        <Title>点卡片可以选中</Title>
        <Body>{DESCRIPTION}</Body>
      </Card>
      <Card
        accessibilityLabel="标签，带标签，图片加载不了，昨天"
        header={
          <View className="h-43">
            <ImageFill source={BROKEN_IMAGE} />
          </View>
        }
        footer={<Meta>昨天</Meta>}
        onPress={() => toast.text("点了卡片")}
      >
        <Tag label="标签" tone="brand" />
        <Title>带标签，图片加载不了</Title>
        <Body>
          说明写得很长的时候，只显示前面两行，后面的用省略号代替。要看完整的内容，就点开卡片，在里面慢慢看。这一句是故意多写的，屏幕宽一些也放不下。
        </Body>
      </Card>
      <View className="flex-row gap-3">
        <Card
          className="flex-1"
          header={
            <View className="h-33">
              <ImageFill source={SAMPLE_IMAGE} />
            </View>
          }
          footer={<Meta>48 张</Meta>}
        >
          <Title>两张一行</Title>
        </Card>
        <Card
          className="flex-1"
          header={
            <View className="h-33">
              <ImageFill source={null} />
            </View>
          }
          footer={<Meta>26 张</Meta>}
        >
          <Title>图片还没到</Title>
        </Card>
      </View>
      <Card
        accessibilityLabel="最下面一行放别的，128 元起"
        actions={bookmark}
        onPress={() => toast.text("点了卡片")}
        footer={
          <>
            <Text className="text-soft-lg font-soft-semibold text-soft-brand-text">¥128</Text>
            <Text className="text-soft-xs text-soft-text-secondary">起</Text>
          </>
        }
        testID="card-frame"
      >
        <Title>自己拼的卡片</Title>
        <Text className="text-soft-md text-soft-text-secondary">最下面一行放价格。</Text>
      </Card>
      {/* 整张不能点，里面放按钮 */}
      <Card
        footer={
          <View className="flex-1 flex-row justify-end gap-2">
            <Button variant="secondary" size="sm" label="以后再说" onPress={() => {}} />
            <Button size="sm" label="去看看" onPress={() => toast.text("点了去看看")} />
          </View>
        }
      >
        <Title>整张不点，里面放按钮</Title>
        <Body>没有传 onPress 时卡片只是一块面板，里面的控件各点各的。</Body>
      </Card>
    </Section>
  );
}
