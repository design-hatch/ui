import { UserRound } from "lucide-react";
import { Avatar } from "@ui/web/avatar";
import { Badge } from "@ui/web/badge";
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
          <Avatar name="陆远" image={portrait} size="lg" labelled />
          <Avatar name="陆远" image="/没有这张图.jpg" size="lg" labelled />
        </Row>
        <Row label="没有姓名">
          <Avatar name="访客" icon={<UserRound />} size="lg" labelled />
        </Row>
        <Row label="角标">
          <Avatar
            name="陆远"
            image={portrait}
            badge={<Badge tone="success" className="size-3" />}
            badgePosition="bottom"
            labelled="陆远，在线"
          />
          <Avatar
            name="许然"
            size="lg"
            badge={<Badge tone="success" className="size-4" />}
            badgePosition="bottom"
            labelled="许然，在线"
          />
          <Avatar name="林晓" badge={<Badge count={3} />} labelled="林晓，3 条没看" />
          <Avatar name="周宁" size="lg" badge={<Badge count={120} />} labelled="周宁，120 条没看" />
        </Row>
      </div>
    </White>
  );
}
