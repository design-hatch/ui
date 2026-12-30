import type { ReactNode } from "react";
import { Image, View } from "react-native";
import { IconButton, type IconButtonVariant } from "@ui/mobile-soft/icon-button";
import { InboxIcon, RefreshIcon } from "@ui/mobile-soft/icons";
import { Text } from "@ui/mobile-soft/text";
import { SAMPLE_IMAGE } from "../../../sample-image";
import { Section } from "../../../section";

const VARIANTS: [IconButtonVariant, string][] = [
  ["ghost", "透明"],
  ["subtle", "浅底"],
  ["elevated", "白底"],
  ["primary", "主要"],
];

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="flex-row items-center gap-4">
      <Text className="w-12 text-soft-xs text-soft-text-secondary">{label}</Text>
      {children}
    </View>
  );
}

/** 48 的默认和禁用，32 的默认和禁用；按下的样子要按住看 */
function Buttons({ variant }: { variant: IconButtonVariant }) {
  return (
    <>
      <IconButton variant={variant} icon={RefreshIcon} label="刷新" onPress={() => {}} />
      <IconButton variant={variant} icon={RefreshIcon} label="刷新" disabled />
      <IconButton variant={variant} size="sm" icon={RefreshIcon} label="刷新" onPress={() => {}} />
      <IconButton variant={variant} size="sm" icon={RefreshIcon} label="刷新" disabled />
    </>
  );
}

export function IconButtonDemo() {
  return (
    <Section title="图标按钮">
      {VARIANTS.map(([variant, label]) => (
        <Row key={variant} label={label}>
          <Buttons variant={variant} />
        </Row>
      ))}
      <Row label="画面上">
        {/* 盖在照片上才看得出压暗的效果 */}
        <View className="flex-row items-center gap-4 overflow-hidden rounded-soft-lg p-2">
          <Image
            source={SAMPLE_IMAGE}
            style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
          />
          <Buttons variant="media" />
        </View>
      </Row>
      <Row label="带红点">
        <IconButton icon={InboxIcon} label="消息，有新消息" dot onPress={() => {}} />
      </Row>
    </Section>
  );
}
