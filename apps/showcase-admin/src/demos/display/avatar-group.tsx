import { Avatar } from "@ui/admin/avatar";
import { AvatarGroup } from "@ui/admin/avatar-group";
import { Row } from "../../row";

const PEOPLE = ["张三", "李四", "王五", "赵六", "孙七", "周八", "吴九", "郑十"];
const avatars = (count: number) =>
  PEOPLE.slice(0, count).map((name) => <Avatar key={name} name={name} />);

export function AvatarGroupDemo() {
  return (
    <>
      <Row label="放得下">
        <AvatarGroup>{avatars(3)}</AvatarGroup>
      </Row>
      <Row label="人多">
        <AvatarGroup>{avatars(8)}</AvatarGroup>
      </Row>
      <Row label="只取了前几个">
        <AvatarGroup max={4} total={128}>
          {avatars(4)}
        </AvatarGroup>
      </Row>
    </>
  );
}
