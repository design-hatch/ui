import { Copy, Ellipsis, Folder, LayoutTemplate, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { DropdownMenu, MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { Row } from "../row";
import { FILES_BROKEN, FILES_PICTURES } from "../samples/files-pictures";

function CardMore({ onCover = false }: { onCover?: boolean }) {
  return (
    <DropdownMenu
      align="end"
      trigger={
        <IconButton
          icon={Ellipsis}
          label="更多"
          size="sm"
          variant={onCover ? "elevated" : "ghost"}
        />
      }
    >
      <MenuItem icon={Pencil}>改名</MenuItem>
      <MenuItem icon={Copy}>创建副本</MenuItem>
      <MenuDivider />
      <MenuItem icon={Trash2} danger>
        删除
      </MenuItem>
    </DropdownMenu>
  );
}

export function CardDemo() {
  const [picked, setPicked] = useState("noon");
  const [opened, setOpened] = useState(0);
  return (
    <>
      <Row label="带封面">
        <Card className="w-52" title="卡片标题" description="昨天更新" cover={null} />
        <Card
          className="w-52"
          title="卡片标题"
          description="昨天更新"
          cover={null}
          onClick={() => setOpened(opened + 1)}
          actions={<CardMore onCover />}
        />
        <Card className="w-52" title="卡片标题" description="昨天更新" cover={null} selected />
      </Row>
      <Row label="纯文字">
        <Card className="w-52" title="卡片标题" description="12 个文件，昨天更新" icon={Folder} />
        <Card
          className="w-52"
          title="卡片标题"
          description="12 个文件，昨天更新"
          icon={Folder}
          onClick={() => setOpened(opened + 1)}
          actions={<CardMore />}
        />
        <Card
          className="w-52"
          title="卡片标题"
          description="12 个文件，昨天更新"
          icon={Folder}
          selected
        />
        <span className="text-ui-sm text-ui-text-secondary">中间的能点，点了 {opened} 次</span>
      </Row>
      <Row label="点了选中">
        {(["dawn", "noon", "dusk"] as const).map((key) => (
          <Card
            key={key}
            className="w-52"
            title={{ dawn: "清晨", noon: "正午", dusk: "傍晚" }[key]}
            cover={FILES_PICTURES[key]}
            coverHeight={112}
            selected={picked === key}
            onClick={() => setPicked(key)}
          />
        ))}
      </Row>
      <Row label="特殊情况">
        <Card
          className="w-52"
          title="图片没加载出来"
          description="12-20"
          cover={FILES_BROKEN}
          onClick={() => {}}
        />
        <Card
          className="w-52"
          title="名称特别长的一个模板，一行放不下"
          description="2026 年 12 月 20 日更新"
          cover={FILES_PICTURES.snow}
          href="#card"
        />
        <Card
          className="w-52"
          title="名称特别长的一个模板，一行放不下"
          description="一共 1,280 个文件，2026 年 12 月 20 日更新"
          icon={LayoutTemplate}
          href="#card"
          actions={<CardMore />}
        />
        <Card className="w-52" title="只有标题" icon={LayoutTemplate} />
      </Row>
    </>
  );
}
