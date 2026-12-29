import { AvatarGroup } from "@/components/ui/avatar-group";
import portrait from "../../assets/photos/portrait-05.jpg";
import { White } from "../../row";

const PEOPLE = [
  { name: "陆远", src: portrait },
  { name: "林晓" },
  { name: "许然" },
  { name: "周宁" },
  { name: "沈一帆" },
];

export function AvatarGroupDemo() {
  return (
    <White>
      <div className="flex flex-wrap items-center gap-8">
        <AvatarGroup people={PEOPLE.slice(0, 3)} />
        <AvatarGroup people={PEOPLE} />
        <AvatarGroup people={PEOPLE} total={128} />
      </div>
    </White>
  );
}
