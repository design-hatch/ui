import { Copy, Ellipsis, Folder, Image, LayoutTemplate, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@ui/desktop/avatar";
import { Card, CardDescription, type CardProps, CardTitle } from "@ui/desktop/card";
import { DropdownMenu, MenuDivider, MenuItem } from "@ui/desktop/dropdown-menu";
import { IconButton } from "@ui/desktop/icon-button";
import { ImageFill } from "@ui/desktop/image-fill";
import { List, ListItem } from "@ui/desktop/list-item";
import { Row } from "../../row";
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

/** 高 128 的封面，没有图时是渐变的占位 */
const CardCover = ({ src = null }: { src?: string | null }) => (
  <ImageFill src={src} icon={Image} className="h-32 w-full" />
);

const CardPhoto = (props: Omit<CardProps, "children">) => (
  <Card className="w-52" header={<CardCover />} {...props}>
    <CardTitle trailing="昨天更新">卡片标题</CardTitle>
  </Card>
);

const CardFolder = (props: Omit<CardProps, "children">) => (
  <Card className="w-52" {...props}>
    <CardTitle leading={<Folder size={16} />}>卡片标题</CardTitle>
    <CardDescription>12 个文件，昨天更新</CardDescription>
  </Card>
);

export function CardDemo() {
  const [picked, setPicked] = useState("noon");
  const [opened, setOpened] = useState(0);
  const open = () => setOpened(opened + 1);
  return (
    <>
      <Row label="带封面">
        <CardPhoto />
        <CardPhoto onClick={open} actions={<CardMore onCover />} />
        <CardPhoto selected />
      </Row>
      <Row label="纯文字">
        <CardFolder />
        <CardFolder onClick={open} actions={<CardMore />} />
        <CardFolder selected />
        <span className="text-ui-sm text-ui-text-secondary">中间的能点，点了 {opened} 次</span>
      </Row>
      <Row label="点了选中">
        {(["dawn", "noon", "dusk"] as const).map((key) => (
          <Card
            key={key}
            className="w-52"
            selected={picked === key}
            onClick={() => setPicked(key)}
            header={<ImageFill src={FILES_PICTURES[key]} icon={Image} className="h-28 w-full" />}
          >
            <CardTitle>{{ dawn: "清晨", noon: "正午", dusk: "傍晚" }[key]}</CardTitle>
          </Card>
        ))}
      </Row>
      <Row label="特殊情况">
        <Card className="w-52" header={<CardCover src={FILES_BROKEN} />} onClick={() => {}}>
          <CardTitle trailing="12-20">图片没加载出来</CardTitle>
        </Card>
        <Card className="w-52" header={<CardCover src={FILES_PICTURES.snow} />} href="#card">
          <CardTitle trailing="2026 年 12 月 20 日更新">名称特别长的一个模板，一行放不下</CardTitle>
        </Card>
        <Card className="w-52" href="#card" actions={<CardMore />}>
          <CardTitle leading={<LayoutTemplate size={16} />}>
            名称特别长的一个模板，一行放不下
          </CardTitle>
          <CardDescription>一共 1,280 个文件，2026 年 12 月 20 日更新</CardDescription>
        </Card>
        <Card className="w-52">
          <CardTitle leading={<LayoutTemplate size={16} />}>只有标题</CardTitle>
        </Card>
      </Row>
      <Row label="底下再加一行">
        <Card
          className="w-52"
          onClick={open}
          footer={
            <>
              <Avatar name="李四" size="sm" />
              <span className="text-ui-xs text-ui-text-secondary">李四负责</span>
            </>
          }
        >
          <CardTitle>项目计划</CardTitle>
          <CardDescription>还有 3 天到期</CardDescription>
        </Card>
      </Row>
      <Row label="当面板用，里面自己排">
        <Card className="w-76" classNames={{ content: "p-2" }}>
          <List label="最近打开">
            <ListItem icon={LayoutTemplate} title="会议记录" trailing="昨天" onClick={open} />
            <ListItem icon={Folder} title="项目资料" trailing="12-18" onClick={open} />
          </List>
        </Card>
      </Row>
    </>
  );
}
