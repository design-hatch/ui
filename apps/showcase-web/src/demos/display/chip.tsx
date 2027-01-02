import { type ReactNode, useState } from "react";
import { Chip, ChipGroup } from "@ui/web/chip";

const TOPICS = ["协作方法", "远程办公", "产品动态", "案例"];
const INDUSTRIES = [
  { name: "设计", count: 24 },
  { name: "教育", count: 1280 },
  { name: "零售", count: 7 },
  { name: "制造", count: 0 },
];

const Part = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex min-w-0 flex-col gap-3">
    <span className="text-ui-sm text-ui-text-secondary">{label}</span>
    {children}
  </div>
);

export function ChipDemo() {
  const [topic, setTopic] = useState("全部");
  const [picked, setPicked] = useState<readonly string[]>(["教育"]);
  return (
    <div className="flex flex-col gap-8">
      <Part label="单选，按钮">
        <ChipGroup label="按主题筛选">
          {["全部", ...TOPICS].map((name) => (
            <Chip key={name} selected={name === topic} onSelectedChange={() => setTopic(name)}>
              {name}
            </Chip>
          ))}
        </ChipGroup>
      </Part>
      <Part label="多选，带数量">
        <ChipGroup label="按行业筛选">
          {INDUSTRIES.map(({ name, count }) => (
            <Chip
              key={name}
              badge={count.toLocaleString("en-US")}
              disabled={count === 0}
              selected={picked.includes(name)}
              onSelectedChange={(selected) =>
                setPicked((last) =>
                  selected ? [...last, name] : last.filter((other) => other !== name),
                )
              }
            >
              {name}
            </Chip>
          ))}
        </ChipGroup>
      </Part>
      <Part label="链接，居中，选中的在最后，手机上会自己滑过去">
        <ChipGroup label="文章分类" centered>
          {["全部", ...TOPICS].map((name) => (
            <Chip key={name} href={`#${name}`} selected={name === "案例"}>
              {name}
            </Chip>
          ))}
        </ChipGroup>
      </Part>
      <Part label="单个，自己记住选中没有；字很多时换行">
        <div className="flex flex-wrap gap-2">
          <Chip defaultSelected>只看视频</Chip>
          <Chip disabled>还没开放</Chip>
          <Chip disabled selected>
            选中了不能改
          </Chip>
          <Chip>
            适合刚开始用文档协作、团队人数在二十人以内、经常需要跨城市一起写方案并且希望减少会议的小团队
          </Chip>
        </div>
      </Part>
    </div>
  );
}
