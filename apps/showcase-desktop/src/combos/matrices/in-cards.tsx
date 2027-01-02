import { Ellipsis, FileText, Folder, Plus } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Avatar } from "@ui/desktop/avatar";
import { AvatarGroup } from "@ui/desktop/avatar-group";
import { Badge } from "@ui/desktop/badge";
import { Banner } from "@ui/desktop/banner";
import { Button } from "@ui/desktop/button";
import { Card, CardDescription, CardTitle } from "@ui/desktop/card";
import { Grid, GridItem, GridTitle } from "@ui/desktop/grid";
import { IconButton } from "@ui/desktop/icon-button";
import { ImageFill } from "@ui/desktop/image-fill";
import { Kbd } from "@ui/desktop/kbd";
import { List, ListItem } from "@ui/desktop/list-item";
import { ProgressBar } from "@ui/desktop/progress-bar";
import { ProgressRing } from "@ui/desktop/progress-ring";
import { SegmentedControl } from "@ui/desktop/segmented-control";
import { SelectField } from "@ui/desktop/select-field";
import { Switch } from "@ui/desktop/switch";
import { Tag } from "@ui/desktop/tag";
import { TextField } from "@ui/desktop/text-field";
import photo from "../../assets/photos/window-flowers.jpg";
import { Axis, Case, Cases, CHOICES } from "../matrix";

const STATES = [
  { value: "panel", label: "面板" },
  { value: "link", label: "能点" },
  { value: "selected", label: "选中" },
  { value: "disabled", label: "禁用" },
] as const;
type State = (typeof STATES)[number]["value"];

const nothing = () => {};
const LONG = "名称很长很长很长很长很长很长很长很长很长很长很长";
const image = <ImageFill src={photo} icon={FileText} className="h-24 w-full" />;
/** 压在图上的用有底色的，直接在卡片上的用没有底色的 */
const more = <IconButton icon={Ellipsis} label="更多" size="sm" />;
const moreOnImage = <IconButton icon={Ellipsis} label="更多" size="sm" variant="subtle" />;

/** 上边、名称的前后、底下一行、右上角，各放不放 */
const SLOTS: readonly {
  name: string;
  header?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  title?: string;
  footer?: ReactNode;
  actions?: ReactNode;
}[] = [
  { name: "只有名称和说明" },
  { name: "名称前面图标，后面小字", leading: <Folder size={16} />, trailing: "昨天更新" },
  { name: "名称后面标签，右上角操作", trailing: <Tag tone="success">标签</Tag>, actions: more },
  { name: "名称后面徽标", trailing: <Badge count={12} /> },
  {
    name: "名称很长，前后都有",
    title: LONG,
    leading: <Folder size={16} />,
    trailing: "昨天更新",
    actions: more,
  },
  {
    name: "底下头像和标签",
    footer: (
      <>
        <AvatarGroup max={2}>
          <Avatar name="张三" />
          <Avatar name="李四" />
          <Avatar name="王五" />
        </AvatarGroup>
        <Tag className="ml-auto">标签</Tag>
      </>
    ),
  },
  {
    name: "底下按钮",
    footer: (
      <>
        <Button size="sm" variant="secondary">
          次要
        </Button>
        <Button size="sm" variant="ghost">
          文字
        </Button>
      </>
    ),
  },
  { name: "底下进度条", footer: <ProgressBar label="进度" value={40} className="flex-1" /> },
  { name: "上边图片，右上角操作", header: image, actions: moreOnImage },
  {
    name: "上边图片，底下标签和徽标",
    header: image,
    trailing: "昨天",
    footer: (
      <>
        <Tag tone="info">标签</Tag>
        <Badge tone="neutral" count={12} />
      </>
    ),
  },
];

function SlotCards({ state }: { state: State }) {
  return SLOTS.map(({ name, title = "名称", leading, trailing, ...slots }) => (
    <Case key={name} label={name}>
      <Card
        {...slots}
        selected={state === "selected"}
        disabled={state === "disabled"}
        onClick={state === "link" || state === "selected" ? nothing : undefined}
      >
        <CardTitle leading={leading} trailing={trailing}>
          {title}
        </CardTitle>
        <CardDescription>名称下面的说明</CardDescription>
      </Card>
    </Case>
  ));
}

/** 卡片只当一块面板，里面放别的组件 */
function PanelCards() {
  return (
    <>
      <Case label="里面放输入框和按钮">
        <Card classNames={{ content: "gap-3" }}>
          <TextField label="文本框" placeholder="占位文字" />
          <SelectField label="选择框" options={CHOICES} defaultValue="one" />
          <SegmentedControl label="分段按钮" options={CHOICES} defaultValue="one" />
          <div className="flex items-center gap-2">
            <Button variant="secondary" icon={Plus}>
              次要
            </Button>
            <IconButton icon={Plus} label="新建" variant="subtle" />
            <Kbd shortcut="mod+n" />
            <Switch aria-label="开关" defaultChecked className="ml-auto" />
          </div>
        </Card>
      </Case>
      <Case label="里面放列表，去掉留白">
        <Card classNames={{ content: "gap-0 p-2" }}>
          <List label="列表">
            <ListItem icon={FileText} title="第一项" trailing="昨天" onClick={nothing} />
            <ListItem icon={FileText} title="第二项" trailing="昨天" selected onClick={nothing} />
            <ListItem icon={FileText} title="第三项" trailing="昨天" disabled />
          </List>
        </Card>
      </Case>
      <Case label="里面放横幅和进度">
        <Card classNames={{ content: "gap-3" }}>
          <Banner tone="warning" title="横幅" message="一句说明" />
          <div className="flex items-center gap-3">
            <ProgressRing label="进度" value={40} />
            <ProgressBar label="进度条" value={40} className="flex-1" />
          </div>
        </Card>
      </Case>
    </>
  );
}

/** 宫格的一格里从上往下放什么 */
const PICTURES: readonly { name: string; node: ReactNode }[] = [
  { name: "图标", node: <Folder size={40} className="text-ui-brand-text" /> },
  { name: "图片", node: <ImageFill src={photo} icon={FileText} className="h-16 w-full" /> },
  { name: "头像", node: <Avatar name="张三" size="xl" /> },
  { name: "头像带徽标", node: <Avatar name="李四" size="xl" badge={<Badge count={3} />} /> },
  { name: "没有姓名的头像", node: <Avatar name="" size="xl" /> },
  {
    name: "图标和标签",
    node: (
      <>
        <FileText size={40} className="text-ui-text-secondary" />
        <Tag>标签</Tag>
      </>
    ),
  },
  {
    name: "图标和徽标",
    node: (
      <>
        <FileText size={40} className="text-ui-text-secondary" />
        <Badge tone="neutral" count={12} />
      </>
    ),
  },
  { name: LONG, node: <Folder size={40} className="text-ui-brand-text" /> },
];

/** 宫格里选中、禁用由 Grid 管，里面的名称自己从它那里读 */
function GridCells({ state, cards }: { state: State; cards: boolean }) {
  const items = PICTURES.map(({ name }) => ({
    key: name,
    label: name,
    disabled: state === "disabled",
  }));
  const [picked, setPicked] = useState<ReadonlySet<string>>(
    new Set(state === "selected" ? items.map(({ key }) => key) : []),
  );
  return (
    <Grid
      label={cards ? "宫格里的卡片" : "宫格"}
      items={items}
      itemHeight={cards ? 148 : 124}
      minItemWidth={130}
      selected={picked}
      onSelectedChange={setPicked}
    >
      {({ key, label }) => {
        const node = PICTURES.find(({ name }) => name === key)?.node;
        return cards ? (
          <Card
            header={
              <span className="flex flex-1 flex-col items-center justify-center gap-1">{node}</span>
            }
            actions={moreOnImage}
          >
            <CardTitle>{label}</CardTitle>
            <CardDescription>说明</CardDescription>
          </Card>
        ) : (
          <GridItem>
            <span className="flex h-20 w-full flex-col items-center justify-center gap-1">
              {node}
            </span>
            <GridTitle>{label}</GridTitle>
          </GridItem>
        );
      }}
    </Grid>
  );
}

/** 卡片的几个位置各放不放，再换能不能点、选中和禁用。鼠标停在一张上，看右上角的操作有没有压住别的 */
export function InCardsMatrix() {
  const [state, setState] = useState<State>("panel");
  return (
    <div className="flex flex-col gap-8">
      <Axis label="状态" options={STATES} value={state} onValueChange={setState} />
      <Cases>
        <SlotCards state={state} />
        <PanelCards />
      </Cases>
      <Case label="宫格的一格 GridItem">
        <GridCells key={state} state={state} cards={false} />
      </Case>
      <Case label="宫格里放卡片">
        <GridCells key={state} state={state} cards />
      </Case>
    </div>
  );
}
