import { Copy, Ellipsis, Folder, Image, LayoutTemplate, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Card, CardDescription, CardTitle } from "@ui/desktop/card";
import { DropdownMenu, MenuDivider, MenuItem } from "@ui/desktop/dropdown-menu";
import { Grid, GridItem, GridTitle } from "@ui/desktop/grid";
import { IconButton } from "@ui/desktop/icon-button";
import { ImageFill } from "@ui/desktop/image-fill";
import { Row } from "../../row";
import { FILES_PHOTOS } from "../../samples/files-list";

function GridMore({ onCover = false }: { onCover?: boolean }) {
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

function GridPhotos() {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["12-1"]));
  const [said, setSaid] = useState("还没打开");
  return (
    <div className="flex w-full flex-col gap-2">
      <Grid
        label="照片"
        className="h-120 w-full"
        groups={FILES_PHOTOS}
        // 上下各 8、封面 112、名称一行 28
        itemHeight={156}
        minItemWidth={180}
        selected={selected}
        onSelectedChange={setSelected}
        onOpen={(key) => setSaid(`打开了 ${key}`)}
      >
        {({ label, date, src }) => (
          <Card
            header={<ImageFill src={src} icon={Image} className="w-full" />}
            actions={<GridMore onCover />}
          >
            <CardTitle trailing={date}>{label}</CardTitle>
          </Card>
        )}
      </Grid>
      <span role="status" className="text-ui-sm text-ui-text-secondary">
        {said}。已选 {selected.size} 张
      </span>
    </div>
  );
}

const GRID_TEMPLATES = ["会议记录", "项目计划", "周报", "读书笔记"].map((name, index) => ({
  key: name,
  label: name,
  detail: `用过 ${index * 3 + 2} 次`,
  icon: index === 1 ? Folder : LayoutTemplate,
  disabled: index === 3,
}));

function GridTemplates() {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["会议记录"]));
  const [names, setNames] = useState<Record<string, string>>({});
  return (
    <Grid
      label="模板"
      className="w-full"
      // 上下各 16、名称 24、间隔 4、说明 18
      itemHeight={78}
      minItemWidth={180}
      multiple={false}
      items={GRID_TEMPLATES.map((one) => ({ ...one, label: names[one.key] ?? one.label }))}
      selected={selected}
      onSelectedChange={setSelected}
      onRename={(key, name) => setNames({ ...names, [key]: name })}
    >
      {({ label, detail, icon: Icon }) => (
        <Card actions={<GridMore />}>
          <CardTitle leading={<Icon size={16} />}>{label}</CardTitle>
          <CardDescription>{detail}</CardDescription>
        </Card>
      )}
    </Grid>
  );
}

const GRID_COLORS = [
  { key: "blue", label: "品牌色", look: "bg-ui-brand-solid" },
  { key: "green", label: "成功", look: "bg-ui-success-solid" },
  { key: "red", label: "出错", look: "bg-ui-error-solid" },
  { key: "gray", label: "凹陷", look: "bg-ui-bg-sunken", disabled: true },
];

/** 没有底色的一格，放什么自己定 */
function GridColors() {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["green"]));
  return (
    <div className="w-full rounded-ui-xl bg-ui-bg-surface ground-ui-surface shadow-ui-sm">
      <Grid
        label="颜色"
        role="listbox"
        padded
        itemHeight={92}
        minItemWidth={120}
        items={GRID_COLORS}
        selected={selected}
        onSelectedChange={setSelected}
      >
        {({ label, look }) => (
          <GridItem>
            <span className={`h-12 w-full rounded-ui-md ${look}`} />
            <GridTitle>{label}</GridTitle>
          </GridItem>
        )}
      </Grid>
    </div>
  );
}

export function GridDemo() {
  return (
    <>
      <Row label="按月分组，放卡片">
        <GridPhotos />
      </Row>
      <Row label="只选一个，能改名">
        <GridTemplates />
      </Row>
      <Row label="铺满一张白卡片">
        <GridColors />
      </Row>
    </>
  );
}
