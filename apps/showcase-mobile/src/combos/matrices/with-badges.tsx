import { type ReactNode, useState } from "react";
import { View } from "react-native";
import { Avatar, type AvatarSize } from "@ui/mobile/avatar";
import { Badge } from "@ui/mobile/badge";
import type { Surface } from "@ui/mobile/environment";
import { IconButton, type IconButtonVariant } from "@ui/mobile/icon-button";
import { InboxIcon, SearchIcon, UserIcon } from "@ui/mobile/icons";
import { TabBar } from "@ui/mobile/tab-bar";
import { Text } from "@ui/mobile/text";
import { InPage } from "../../pane";
import { HouseIcon } from "../../sample-icons";
import { Section } from "../../section";
import { Axis, Case, Swatch } from "../matrix";

const nothing = () => {};

/**
 * 每一行都放这几种角标：圆点、一位数、超过 99、两个字、另外两种颜色的。
 * 最后一个数字是 0：角标不画，外面垫的那一圈也不该留下，看起来和没放一样
 */
const BADGES: ReactNode[] = [
  <Badge key="dot" />,
  <Badge key="one" count={3} />,
  <Badge key="many" count={120} />,
  <Badge key="text" text="新" />,
  <Badge key="success" tone="success" />,
  <Badge key="brand" tone="brand" count={8} />,
  <Badge key="zero" count={0} />,
];

function Row({ label, children }: { label: string; children: (badge: ReactNode) => ReactNode }) {
  return (
    <View className="gap-1">
      <Text className="text-ui-xs text-ui-text-secondary">{label}</Text>
      <View className="flex-row flex-wrap items-center gap-x-4 gap-y-2">
        {BADGES.map((badge, index) => (
          <View key={index}>{children(badge)}</View>
        ))}
      </View>
    </View>
  );
}

const BUTTONS: [IconButtonVariant, string][] = [
  ["ghost", "图标按钮 透明"],
  ["subtle", "图标按钮 浅底"],
  ["elevated", "图标按钮 白底"],
  ["primary", "图标按钮 主要"],
];
const AVATARS: AvatarSize[] = ["sm", "md", "lg", "xl"];

const SURFACES = [
  { value: "page", label: "页面色" },
  { value: "surface", label: "白色" },
  { value: "sunken", label: "凹陷" },
] as const satisfies readonly { value: Surface; label: string }[];

const TABS = [
  { value: "a", label: "首页", icon: HouseIcon, badge: <Badge /> },
  { value: "b", label: "发现", icon: SearchIcon, badge: <Badge count={3} /> },
  { value: "c", label: "收件箱", icon: InboxIcon, badge: <Badge count={120} /> },
  { value: "d", label: "我的", icon: UserIcon, badge: <Badge text="新" /> },
];

/** 角标放到每一种能放的地方：外面那一圈跟着底色走。数字变宽时，图标按钮和头像上的往左长，底部标签栏的往右长 */
export function WithBadgesMatrix() {
  const [surface, setSurface] = useState<Surface>("page");
  const [tab, setTab] = useState("a");
  return (
    <Section title="角标 × 放角标的地方">
      <Axis label="底色" items={SURFACES} value={surface} onValueChange={setSurface} />
      <Swatch surface={surface} className="gap-4">
        {BUTTONS.map(([variant, label]) => (
          <Row key={variant} label={label}>
            {(badge) => (
              <IconButton variant={variant} icon={InboxIcon} badge={badge} onPress={nothing} />
            )}
          </Row>
        ))}
        <Row label="图标按钮 32">
          {(badge) => <IconButton size="sm" icon={InboxIcon} badge={badge} onPress={nothing} />}
        </Row>
        <Row label="图标按钮 禁用">
          {(badge) => <IconButton icon={InboxIcon} badge={badge} disabled />}
        </Row>
        {AVATARS.map((size) => (
          <Row key={size} label={`头像 ${size}，右上`}>
            {(badge) => <Avatar size={size} name="头像" badge={badge} />}
          </Row>
        ))}
        {AVATARS.map((size) => (
          <Row key={size} label={`头像 ${size}，右下`}>
            {(badge) => <Avatar size={size} name="头像" badge={badge} badgePosition="bottom" />}
          </Row>
        ))}
      </Swatch>
      <Case label="底部标签栏：选中的那一项，角标外面一圈换成选中的底色">
        <InPage>
          <View className="-mx-4">
            <TabBar items={TABS} value={tab} onValueChange={setTab} />
          </View>
        </InPage>
      </Case>
    </Section>
  );
}
