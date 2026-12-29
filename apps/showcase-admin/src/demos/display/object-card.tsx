import { Ellipsis } from "lucide-react";
import { useState } from "react";
import { DropdownMenu, MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { ObjectCard } from "@/components/ui/object-card";
import { Tag } from "@/components/ui/tag";
import { renderLink } from "../../render-link";
import { Row } from "../../row";

/** 一张画出来的图，代替照片 */
const PICTURE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="420" height="224"><rect width="420" height="224" fill="tan"/><circle cx="320" cy="70" r="36" fill="moccasin"/><path d="M0 224 130 90l90 84 60-50 140 100z" fill="seagreen"/></svg>',
)}`;

const COVERS = [
  {
    id: "report",
    title: "季度经营报表",
    cover: PICTURE,
    description: "四个季度的收入、成本和利润。",
  },
  {
    id: "handbook",
    title: "新人入职手册，名字长到一行放不下的时候",
    cover: null,
    description:
      "第一周安排、常用系统和联系人，还有各部门的位置、报销怎么填、请假找谁批，两行以后省略。",
  },
  { id: "plan", title: "图片没加载出来", cover: "/missing.png", description: "活动目标和分工。" },
];

const common = {
  status: (
    <Tag tone="success" size="sm">
      启用
    </Tag>
  ),
  owner: { name: "张三" },
  time: "2 小时前",
};

const Menu = () => (
  <DropdownMenu
    align="end"
    trigger={<IconButton icon={Ellipsis} label="更多" variant="outline" size="sm" />}
  >
    <MenuItem>编辑</MenuItem>
    <MenuItem>复制</MenuItem>
    <MenuDivider />
    <MenuItem danger>删除</MenuItem>
  </DropdownMenu>
);

export function ObjectCardDemo() {
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set(["plan"]));
  const [chosen, setChosen] = useState("month");
  const pick = (id: string, checked: boolean) => {
    const next = new Set(picked);
    if (checked) next.add(id);
    else next.delete(id);
    setPicked(next);
  };
  return (
    <>
      <Row label="带图，能勾选">
        {COVERS.map(({ id, cover, ...card }) => (
          <ObjectCard
            key={id}
            {...common}
            {...card}
            cover={cover}
            className="w-68 self-stretch"
            href="/component/object-card"
            renderLink={renderLink}
            checked={picked.has(id)}
            onCheckedChange={(checked) => pick(id, checked)}
            actions={<Menu />}
          />
        ))}
      </Row>
      <Row label="纯文字，选一个">
        {[
          { id: "month", title: "按月汇总" },
          { id: "season", title: "按季度汇总" },
        ].map(({ id, title }) => (
          <ObjectCard
            key={id}
            {...common}
            title={title}
            description="一到两行说明，写清它是什么、给谁用。"
            className="w-68"
            checked={chosen === id}
            onClick={() => setChosen(id)}
          />
        ))}
      </Row>
      <Row label="只展示">
        <ObjectCard {...common} title="对象名称" className="w-68" />
      </Row>
    </>
  );
}
