import { Bot, Users } from "lucide-react";
import { Avatar, type AvatarProps } from "@ui/desktop/avatar";
import { Badge } from "@ui/desktop/badge";
import { ListRow, ListTitle } from "@ui/desktop/list-item";
import { Row } from "../../row";

const AVATAR_SIZES: AvatarProps["size"][] = ["sm", "md", "lg", "xl"];
/** 示例用的图片，画在代码里，不用另放文件 */
const AVATAR_PHOTO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#e8c9a8"/><circle cx="32" cy="26" r="12" fill="#5b4636"/><path d="M8 64a24 20 0 0 1 48 0z" fill="#5b4636"/></svg>',
)}`;

export function AvatarDemo() {
  return (
    <>
      <div className="flex flex-col gap-4 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-6 shadow-ui-sm">
        <Row label="文字">
          {AVATAR_SIZES.map((size) => (
            <Avatar key={size} name="张三" size={size} />
          ))}
        </Row>
        <Row label="图标">
          {AVATAR_SIZES.map((size) => (
            <Avatar key={size} name="" size={size} />
          ))}
          <Avatar name="设计小组" icon={Users} />
          <Avatar name="自动回复" icon={Bot} />
        </Row>
        <Row label="图片">
          {AVATAR_SIZES.map((size) => (
            <Avatar key={size} name="张三" image={AVATAR_PHOTO} size={size} />
          ))}
          <Avatar name="李四" image="/missing.png" />
          <span className="text-ui-sm text-ui-text-secondary">没加载出来时写姓名</span>
        </Row>
        <Row label="别的姓名">
          <Avatar name="Morgan" />
          <Avatar name="  带空格" />
          <Avatar name="👨‍👩‍👧 一家人" />
        </Row>
        <Row label="带角标">
          <Avatar name="张三" badge={<Badge />} />
          <Avatar name="张三" image={AVATAR_PHOTO} size="lg" badge={<Badge count={3} />} />
          <Avatar
            name="李四"
            size="lg"
            badge={<Badge className="bg-ui-success-solid" />}
            badgePosition="bottom"
          />
        </Row>
        <Row label="选中的行里">
          <ListRow
            selected
            className="min-h-12 w-60"
            leading={
              <>
                <Avatar name="张三" size="sm" />
                <Avatar name="设计小组" icon={Users} size="sm" className="ml-2" />
                <Avatar name="张三" image={AVATAR_PHOTO} size="sm" className="ml-2" />
              </>
            }
          >
            <ListTitle>张三</ListTitle>
          </ListRow>
        </Row>
      </div>
      <Row label="窗口底色上">
        <Avatar name="李四" />
        <Avatar name="设计小组" icon={Users} />
      </Row>
    </>
  );
}
