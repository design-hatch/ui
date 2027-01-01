import { Avatar } from "@ui/web/avatar";
import { AvatarGroup } from "@ui/web/avatar-group";
import portrait from "../../assets/photos/portrait-05.jpg";
import { White } from "../../row";

const PEOPLE = [
  { name: "陆远", image: portrait },
  { name: "林晓" },
  { name: "许然" },
  { name: "周宁" },
  { name: "沈一帆" },
].map((person) => <Avatar key={person.name} {...person} size="sm" />);

export function AvatarGroupDemo() {
  return (
    <White>
      <div className="flex flex-wrap items-center gap-8">
        <AvatarGroup>{PEOPLE.slice(0, 3)}</AvatarGroup>
        <AvatarGroup>{PEOPLE}</AvatarGroup>
        <AvatarGroup total={128}>{PEOPLE}</AvatarGroup>
      </div>
    </White>
  );
}
