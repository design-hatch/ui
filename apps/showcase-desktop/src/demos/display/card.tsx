import { Copy, Ellipsis, Folder, LayoutTemplate, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Card, type CardEntry, CardGrid } from "@/components/ui/card";
import { DropdownMenu, MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { Row } from "../../row";
import { FILES_PHOTOS } from "../../samples/files-list";
import { FILES_BROKEN, FILES_PICTURES } from "../../samples/files-pictures";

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

function CardGridPhotos() {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["12-1"]));
  const [said, setSaid] = useState("还没打开");
  return (
    <div className="flex w-full flex-col gap-2">
      <CardGrid
        label="照片"
        className="h-120 w-full"
        groups={FILES_PHOTOS}
        selected={selected}
        onSelectedChange={setSelected}
        onOpen={(key) => setSaid(`打开了 ${key}`)}
        actions={() => <CardMore onCover />}
      />
      <span role="status" className="text-ui-sm text-ui-text-secondary">
        {said}。已选 {selected.size} 张
      </span>
    </div>
  );
}

const CARD_TEMPLATES: readonly CardEntry[] = ["会议记录", "项目计划", "周报", "读书笔记"].map(
  (title, index) => ({
    key: title,
    title,
    description: `用过 ${index * 3 + 2} 次`,
    icon: index === 1 ? Folder : LayoutTemplate,
    disabled: index === 3,
  }),
);

function CardGridTemplates() {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["会议记录"]));
  const [names, setNames] = useState<Record<string, string>>({});
  return (
    <CardGrid
      label="模板"
      className="w-full"
      coverHeight={null}
      multiple={false}
      items={CARD_TEMPLATES.map((card) => ({ ...card, title: names[card.key] ?? card.title }))}
      selected={selected}
      onSelectedChange={setSelected}
      onRename={(key, name) => setNames({ ...names, [key]: name })}
      actions={() => <CardMore />}
    />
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
      <Row label="按月分组的宫格">
        <CardGridPhotos />
      </Row>
      <Row label="只选一个，能改名">
        <CardGridTemplates />
      </Row>
    </>
  );
}
