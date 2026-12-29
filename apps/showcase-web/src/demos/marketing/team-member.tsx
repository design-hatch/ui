import { Image } from "@/components/ui/image";
import { TeamMember } from "@/components/ui/team-member";
import linXiao from "../../assets/photos/portrait-01.jpg";
import xuRan from "../../assets/photos/portrait-02.jpg";
import zhouNing from "../../assets/photos/portrait-03.jpg";
import shenYifan from "../../assets/photos/portrait-04.jpg";

const TEAM = [
  { name: "林晓", role: "产品设计", photo: linXiao },
  { name: "许然", role: "工程", photo: xuRan },
  { name: "周宁", role: "客户成功", photo: zhouNing },
  { name: "沈一帆", role: "运营", photo: shenYifan },
];
const grid = "grid grid-cols-2 gap-x-3 gap-y-4 ui-tablet:gap-6 ui-desktop:grid-cols-4";

export function TeamMemberDemo() {
  return (
    <div className="flex flex-col gap-10">
      <div className={grid}>
        {TEAM.map(({ photo, ...person }) => (
          <TeamMember key={person.name} {...person} image={<img src={photo} alt="" />} />
        ))}
      </div>
      {/* 包一层 Image：加载中有占位，第二张加载失败 */}
      <div className={grid}>
        {TEAM.map(({ photo, ...person }, index) => (
          <TeamMember
            key={person.name}
            {...person}
            image={
              <Image ratio="fill">
                <img src={index === 1 ? "/没有这张图.jpg" : photo} alt="" />
              </Image>
            }
          />
        ))}
      </div>
      <div className={grid}>
        {TEAM.slice(0, 3).map(({ photo: _photo, ...person }) => (
          <TeamMember key={person.name} {...person} variant="avatar" />
        ))}
        <TeamMember
          variant="avatar"
          name="沈一帆"
          role="运营，兼管华东和华南两个地区的活动"
          avatar={shenYifan}
        />
      </div>
    </div>
  );
}
