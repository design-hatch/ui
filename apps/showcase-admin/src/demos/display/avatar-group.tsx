import { AvatarGroup } from "@/components/ui/avatar-group";
import { Row } from "../../row";

const PEOPLE = ["张三", "李四", "王五", "赵六", "孙七", "周八", "吴九", "郑十"].map((name) => ({
  name,
}));

export function AvatarGroupDemo() {
  return (
    <>
      <Row label="放得下">
        <AvatarGroup people={PEOPLE.slice(0, 3)} />
      </Row>
      <Row label="人多">
        <AvatarGroup people={PEOPLE} />
      </Row>
      <Row label="只取了前几个">
        <AvatarGroup people={PEOPLE.slice(0, 4)} max={4} total={128} />
      </Row>
    </>
  );
}
