import { Inbox } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Avatar, type AvatarProps } from "@ui/web/avatar";
import { Badge } from "@ui/web/badge";
import { Chip } from "@ui/web/chip";
import { IconButton, type IconButtonVariant } from "@ui/web/icon-button";
import { SegmentedControl } from "@ui/web/segmented-control";
import { Tabs } from "@ui/web/tabs";
import { Row } from "../../row";
import { Axis, type Surface, surfaceName, Swatch } from "../matrix";

/**
 * 每一行都放这几种：圆点、一位数、两位数、超过 99、一个字、两个字、另外两种颜色的。
 * 最后一个数字是 0：徽标不画，外面那一圈也不该留下，看起来和没放一样
 */
const BADGES: ReactNode[] = [
  <Badge key="dot" />,
  <Badge key="one" count={3} />,
  <Badge key="two" count={28} />,
  <Badge key="many" count={120} />,
  <Badge key="text" text="新" />,
  <Badge key="texts" text="内测" />,
  <Badge key="success" tone="success" />,
  <Badge key="brand" tone="brand" count={8} />,
  <Badge key="zero" count={0} />,
];

const Line = ({
  label,
  children,
}: {
  label: string;
  children: (badge: ReactNode) => ReactNode;
}) => (
  <Row label={label}>
    {BADGES.map((badge, index) => (
      // 数字会伸到外面，两个之间留够地方
      <span key={index} className="mr-4">
        {children(badge)}
      </span>
    ))}
  </Row>
);

const BUTTONS: [IconButtonVariant, string][] = [
  ["ghost", "无底"],
  ["subtle", "浅底"],
  ["elevated", "白底"],
  ["primary", "主要"],
];
const SIZES = ["sm", "lg"] as const;
const AVATARS: NonNullable<AvatarProps["size"]>[] = ["sm", "md", "lg", "xl"];
const SURFACES = (["page", "surface", "raised", "sunken", "brand", "media"] as const).map(
  (value) => ({ value, label: surfaceName(value).split(" ")[0] ?? "" }),
);

const tab = (value: string, badge: ReactNode) => ({ value, label: "标签页", badge, content: null });
const MARKS: [string, ReactNode][] = [
  ["count", "12"],
  ["many", "1,280"],
  ["text", "新"],
  ["badge", <Badge key="badge" count={3} />],
  ["dot", <Badge key="dot" />],
];

/** 徽标放到每一种能放的地方：外面那一圈跟着底色走，数字变宽时往左长，不盖住字和图标。再换放在哪种底上 */
export function WithBadgesMatrix() {
  const [surface, setSurface] = useState<Surface>("page");
  return (
    <div className="flex flex-col gap-10">
      <Axis label="底色" options={SURFACES} value={surface} onValueChange={setSurface} />
      <Swatch surface={surface} className="flex flex-col gap-5">
        {BUTTONS.map(([variant, label]) => (
          <Line key={variant} label={`图标按钮 ${label}`}>
            {(badge) => (
              <IconButton variant={variant} icon={<Inbox />} label="图标按钮" badge={badge} />
            )}
          </Line>
        ))}
        {SIZES.map((size) => (
          <Line key={size} label={`图标按钮 ${size}`}>
            {(badge) => <IconButton size={size} icon={<Inbox />} label="图标按钮" badge={badge} />}
          </Line>
        ))}
        {BUTTONS.map(([variant, label]) => (
          <Line key={variant} label={`禁用 ${label}`}>
            {(badge) => (
              <IconButton
                variant={variant}
                icon={<Inbox />}
                label="图标按钮"
                badge={badge}
                disabled
              />
            )}
          </Line>
        ))}
        {AVATARS.map((size) => (
          <Line key={size} label={`头像 ${size}，右上`}>
            {(badge) => <Avatar size={size} name="头像" badge={badge} />}
          </Line>
        ))}
        {AVATARS.map((size) => (
          <Line key={size} label={`头像 ${size}，右下`}>
            {(badge) => <Avatar size={size} name="头像" badge={badge} badgePosition="bottom" />}
          </Line>
        ))}
        {surface !== "brand" && surface !== "media" && (
          <>
            <Tabs label="下划线" items={MARKS.map(([value, badge]) => tab(value, badge))} />
            <Tabs
              label="胶囊"
              variant="pill"
              items={MARKS.map(([value, badge]) => tab(value, badge))}
            />
            <Row label="筛选标签">
              {MARKS.map(([value, badge], index) => (
                <Chip key={value} badge={badge} defaultSelected={index % 2 === 0}>
                  筛选
                </Chip>
              ))}
            </Row>
            <SegmentedControl
              label="分段控件"
              defaultValue="text"
              options={MARKS.slice(2).map(([value, badge]) => ({ value, badge, label: "分段" }))}
            />
          </>
        )}
      </Swatch>
    </div>
  );
}
