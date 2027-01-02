import { Avatar } from "@ui/desktop/avatar";
import { AvatarGroup } from "@ui/desktop/avatar-group";
import { Row } from "../../row";

const AVATAR_GROUP_PEOPLE = ["张伟", "李娜", "王芳", "赵敏", "陈晨", "刘洋", "周舟", "吴越"];
const avatars = (count = AVATAR_GROUP_PEOPLE.length) =>
  AVATAR_GROUP_PEOPLE.slice(0, count).map((name) => <Avatar key={name} name={name} />);
/** 示例用的图片，画在代码里，不用另放文件 */
const AVATAR_GROUP_PHOTO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="tan"/><circle cx="32" cy="26" r="12" fill="sienna"/><path d="M8 64a24 20 0 0 1 48 0z" fill="sienna"/></svg>',
)}`;

export function AvatarGroupDemo() {
  return (
    <>
      <div className="flex flex-col gap-4 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-6 shadow-ui-sm">
        <Row label="合成数字">
          <AvatarGroup>{avatars()}</AvatarGroup>
        </Row>
        <Row label="放得下">
          <AvatarGroup>{avatars(1)}</AvatarGroup>
          <AvatarGroup>{avatars(2)}</AvatarGroup>
          <AvatarGroup>{avatars(3)}</AvatarGroup>
        </Row>
        <Row label="图片和图标">
          <AvatarGroup>
            <Avatar name="张伟" image={AVATAR_GROUP_PHOTO} />
            <Avatar name="李娜" image="/missing.png" />
            <Avatar name="" />
          </AvatarGroup>
        </Row>
        <Row label="人很多">
          <AvatarGroup total={15}>{avatars(3)}</AvatarGroup>
          <AvatarGroup total={328}>{avatars(3)}</AvatarGroup>
        </Row>
        <Row label="露出 5 个">
          <AvatarGroup max={5}>{avatars()}</AvatarGroup>
        </Row>
      </div>
      <Row label="窗口底色上">
        <AvatarGroup>{avatars()}</AvatarGroup>
      </Row>
    </>
  );
}
