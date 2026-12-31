import { useState } from "react";
import { PhotoCard, PhotoCardFrame } from "@ui/mobile-soft/photo-card";
import { Tag } from "@ui/mobile-soft/tag";
import { Text } from "@ui/mobile-soft/text";
import { SAMPLE_IMAGE } from "../../../sample-image";
import { Section } from "../../../section";

export function PhotoCardDemo() {
  const [selected, setSelected] = useState(true);
  return (
    <Section title="图文卡片">
      <PhotoCard
        image={SAMPLE_IMAGE}
        title="标题文字"
        description="补充说明文字，最多显示两行。这里多写一些，用来检查第二行放不下时，末尾是不是变成省略号。"
        tag="标签"
        meta="补充信息"
        onPress={() => {}}
      />
      <PhotoCard
        image={null}
        title="点一下切换选中"
        description="没有图片时显示占位"
        tag="标签"
        tagTone="success"
        meta="补充信息"
        selected={selected}
        onPress={() => setSelected(!selected)}
      />
      <PhotoCard
        image={SAMPLE_IMAGE}
        title="禁用"
        description="补充说明文字"
        tag="标签"
        meta="补充信息"
        disabled
        onPress={() => {}}
      />
      <PhotoCard image={null} title="只有标题，不能点" />
      <PhotoCardFrame
        image={SAMPLE_IMAGE}
        footer={
          <>
            <Text className="flex-1 text-soft-lg text-soft-text-primary">左下角</Text>
            <Tag label="标签" tone="info" />
          </>
        }
        onPress={() => {}}
      >
        <Text className="text-soft-lg font-semibold text-soft-text-primary">自己拼的内容</Text>
      </PhotoCardFrame>
    </Section>
  );
}
