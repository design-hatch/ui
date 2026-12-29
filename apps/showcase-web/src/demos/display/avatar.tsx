import { UserRound } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import portrait from "../../assets/photos/portrait-05.jpg";
import { Row, White } from "../../row";

export function AvatarDemo() {
  return (
    <White>
      <div className="flex flex-col gap-4">
        <Row label="大小">
          <Avatar name="林晓" size="sm" />
          <Avatar name="林晓" />
          <Avatar name="林晓" size="lg" />
          <Avatar name="林晓" size="xl" />
        </Row>
        <Row label="图片">
          <Avatar name="陆远" src={portrait} size="lg" labelled />
          <Avatar name="陆远" src="/没有这张图.jpg" size="lg" labelled />
        </Row>
        <Row label="没有姓名">
          <Avatar name="访客" icon={<UserRound />} size="lg" labelled />
        </Row>
        <Row label="在线">
          <Avatar name="陆远" src={portrait} online labelled />
          <Avatar name="许然" size="lg" online labelled />
        </Row>
      </div>
    </White>
  );
}
