import { useState } from "react";
import { View } from "react-native";
import { ListGroup } from "@ui/mobile-soft/list";
import { PhotoItem, PhotoRow } from "@ui/mobile-soft/photo-item";
import { Tag } from "@ui/mobile-soft/tag";
import { Text } from "@ui/mobile-soft/text";
import { SAMPLE_IMAGE } from "../../../sample-image";
import { Section } from "../../../section";

export function PhotoItemDemo() {
  const [selected, setSelected] = useState(true);
  return (
    <Section title="图文列表项">
      <ListGroup divider="inset-image">
        <PhotoItem
          image={SAMPLE_IMAGE}
          title="标题文字"
          tag="标签"
          description="补充说明文字"
          meta="补充信息"
          onPress={() => {}}
        />
        <PhotoItem
          image={null}
          title="点一下切换选中"
          tag="标签"
          tagTone="success"
          description="没有图片时显示占位"
          meta="补充信息"
          selected={selected}
          onPress={() => setSelected(!selected)}
        />
        <PhotoItem
          image={SAMPLE_IMAGE}
          title="禁用"
          tag="标签"
          tagTone="neutral"
          description="补充说明文字"
          meta="补充信息"
          disabled
          onPress={() => {}}
        />
        <PhotoItem image={null} title="只有标题，不能点" />
        <PhotoItem
          image={SAMPLE_IMAGE}
          title="一段很长很长的标题，用来检查放不下时末尾是不是省略号"
          tag="标签"
          description="一段很长很长的说明，用来检查放不下时末尾是不是省略号"
          onPress={() => {}}
        />
        <PhotoRow
          image={SAMPLE_IMAGE}
          trailing={<Text className="text-soft-lg text-soft-text-primary">右边</Text>}
          readAsOne
          onPress={() => {}}
        >
          <Text className="text-soft-lg font-semibold text-soft-text-primary">自己拼的内容</Text>
          <View className="flex-row gap-1">
            <Tag label="标签一" tone="info" />
            <Tag label="标签二" />
          </View>
        </PhotoRow>
      </ListGroup>
    </Section>
  );
}
