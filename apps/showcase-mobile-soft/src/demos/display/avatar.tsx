import { View } from "react-native";
import { Avatar, AvatarGroup, type AvatarSize } from "@ui/mobile-soft/avatar";
import { Text } from "@ui/mobile-soft/text";
import { Badge } from "@ui/mobile-soft/badge";
import { BROKEN_IMAGE, SAMPLE_IMAGE } from "../../sample-image";
import { Section } from "../../section";
import { SizeHeader, SizeRow } from "../../size-row";

const SIZES: [AvatarSize, number][] = [
  ["sm", 32],
  ["md", 40],
  ["lg", 56],
  ["xl", 80],
];
const SIDES = SIZES.map(([, side]) => side);

export function AvatarDemo() {
  return (
    <Section title="头像">
      {/* 在线圆点和头像组的描边用的是卡片的底色，所以放在白卡片上看 */}
      <View className="gap-3 rounded-soft-2xl bg-soft-bg-surface p-4 shadow-soft-sm">
        <SizeHeader sizes={SIDES} />
        <SizeRow label="文字" sizes={SIDES}>
          {SIZES.map(([size]) => (
            <Avatar key={size} size={size} name="张三" />
          ))}
        </SizeRow>
        <SizeRow label="图标" sizes={SIDES}>
          {SIZES.map(([size]) => (
            <Avatar key={size} size={size} />
          ))}
        </SizeRow>
        <SizeRow label="图片" sizes={SIDES}>
          {SIZES.map(([size]) => (
            <Avatar key={size} size={size} name="张三" image={SAMPLE_IMAGE} />
          ))}
        </SizeRow>
        <SizeRow label="带角标" sizes={SIDES}>
          {SIZES.map(([size]) => (
            <Avatar key={size} size={size} name="李四" badge={<Badge tone="success" />} />
          ))}
        </SizeRow>
        <View className="flex-row items-center gap-3">
          <Avatar name="李四" badge={<Badge count={3} />} />
          <Avatar name="李四" badge={<Badge tone="success" />} badgePosition="bottom" />
          <Text className="flex-1 text-soft-sm text-soft-text-secondary">
            角标放什么都行，也可以放在右下角
          </Text>
        </View>
        <View className="flex-row items-center gap-3">
          <Avatar name="王五" image={BROKEN_IMAGE} />
          <Avatar name="小林" />
          <Text className="flex-1 text-soft-sm text-soft-text-secondary">
            图片加载不了时，显示名字里的一个字；“小林”显示“林”
          </Text>
        </View>
        <View className="flex-row items-center gap-3">
          <AvatarGroup total={8}>
            <Avatar name="张三" />
            <Avatar name="李四" />
            <Avatar name="王五" />
          </AvatarGroup>
          <Text className="flex-1 text-soft-sm text-soft-text-secondary">头像组，一共 8 人</Text>
        </View>
      </View>
    </Section>
  );
}
