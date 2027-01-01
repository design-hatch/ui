import { Ellipsis, Inbox, Zap } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Accordion, AccordionItem } from "@ui/web/accordion";
import { Avatar } from "@ui/web/avatar";
import { AvatarGroup } from "@ui/web/avatar-group";
import { Badge } from "@ui/web/badge";
import { Button } from "@ui/web/button";
import { Callout } from "@ui/web/callout";
import { Card, CardTitle } from "@ui/web/card";
import { Checkbox } from "@ui/web/checkbox";
import { Chip } from "@ui/web/chip";
import { ChoiceCard, ChoiceCards } from "@ui/web/choice-card";
import { CodeBlock } from "@ui/web/code-block";
import { FeatureIcon } from "@ui/web/feature-icon";
import { IconButton } from "@ui/web/icon-button";
import { Link } from "@ui/web/link";
import { ListRow } from "@ui/web/list-row";
import { ProgressBar } from "@ui/web/progress-bar";
import { SearchField } from "@ui/web/search-field";
import { SegmentedControl } from "@ui/web/segmented-control";
import { SkeletonBlock, SkeletonGroup } from "@ui/web/skeleton";
import { Spinner } from "@ui/web/spinner";
import { Stat } from "@ui/web/stat";
import { StatusIcon } from "@ui/web/status-icon";
import { Switch } from "@ui/web/switch";
import { Table } from "@ui/web/table";
import { Tabs } from "@ui/web/tabs";
import { Tag } from "@ui/web/tag";
import { TextField } from "@ui/web/text-field";
import teamTable from "../../assets/photos/team-table.jpg";
import { Axis, Case, NOWHERE } from "../matrix";

const STATES = [
  { value: "panel", label: "面板" },
  { value: "press", label: "整张能点" },
  { value: "toggle", label: "点一下选中" },
] as const;

type State = (typeof STATES)[number]["value"];

/** 上边的一块、最下面的一行、右下角的操作，各放不放 */
const SLOTS = [
  { header: false, footer: false, actions: false },
  { header: false, footer: true, actions: false },
  { header: false, footer: false, actions: true },
  { header: false, footer: true, actions: true },
  { header: true, footer: false, actions: false },
  { header: true, footer: true, actions: false },
  { header: true, footer: false, actions: true },
  { header: true, footer: true, actions: true },
];

const picture = <img src={teamTable} alt="" className="h-32 w-full object-cover" />;
const more = <IconButton size="sm" icon={<Ellipsis />} label="更多" />;
const note = "text-ui-md text-ui-text-secondary";

/** 主体里放的，一张一种。次要按钮、输入框会换成白底上的样子 */
const BODIES: { name: string; node: ReactNode }[] = [
  {
    name: "直接竖着放",
    node: (
      <>
        <Tag tone="success">标签</Tag>
        <Badge count={3} />
        <Badge text="新" />
        <Badge />
        <Chip badge="12">筛选</Chip>
        <FeatureIcon size="sm" icon={<Zap />} />
        <Avatar name="头像" badge={<Badge count={3} />} />
        <Link href={NOWHERE}>链接</Link>
        <Link href={NOWHERE} variant="arrow">
          链接
        </Link>
        <Checkbox defaultChecked>复选</Checkbox>
        <Switch aria-label="开关" defaultChecked />
        <IconButton variant="subtle" icon={<Inbox />} label="图标按钮" />
        <Spinner />
        <StatusIcon tone="success" />
        <Button variant="secondary">按钮</Button>
      </>
    ),
  },
  {
    name: "输入框和按钮",
    node: (
      <>
        <TextField label="文本框" placeholder="提示文字" />
        <SearchField placeholder="搜索框" />
        <div className="flex flex-wrap gap-3">
          <Button>主要</Button>
          <Button variant="secondary">次要</Button>
          <Button variant="ghost">文字</Button>
        </div>
      </>
    ),
  },
  {
    name: "筛选、分段、标签页",
    node: (
      <>
        <div className="flex flex-wrap gap-2">
          <Chip defaultSelected badge="12">
            选中
          </Chip>
          <Chip>没选</Chip>
          <Chip disabled>禁用</Chip>
        </div>
        <SegmentedControl
          label="分段控件"
          fill
          defaultValue="a"
          options={[
            { value: "a", label: "选项一", badge: "12" },
            { value: "b", label: "选项二" },
          ]}
        />
        <Tabs
          label="标签页"
          items={[
            { value: "a", label: "第一页", badge: "12", content: "第一页的内容" },
            { value: "b", label: "第二页", content: "第二页的内容" },
          ]}
        />
      </>
    ),
  },
  {
    name: "列表行",
    node: [1, 2].map((key) => (
      <ListRow
        key={key}
        leading={<Avatar name="头像" badge={<Badge count={3} />} />}
        trailing={<Tag>标签</Tag>}
      >
        <span className="text-ui-lg font-ui-medium">标题</span>
        <span className={note}>说明文字</span>
      </ListRow>
    )),
  },
  {
    name: "数值和进度",
    node: (
      <>
        <Stat value="1,280" unit="次" label="名称" footer="说明文字" />
        <ProgressBar label="进度条" value={40} />
        <SkeletonGroup className="flex flex-col gap-2">
          <SkeletonBlock className="h-4 w-60 rounded-ui-full" />
          <SkeletonBlock className="h-4 w-40 rounded-ui-full" />
        </SkeletonGroup>
      </>
    ),
  },
  {
    name: "提示块和代码",
    node: (
      <>
        <Callout title="提示块">说明文字</Callout>
        <CodeBlock variant="single" code="const code = 1;" />
      </>
    ),
  },
  {
    name: "折叠面板",
    node: (
      <Accordion defaultValue={["a"]}>
        <AccordionItem value="a" title="展开的">
          里面的内容
        </AccordionItem>
        <AccordionItem value="b" title="收起的" trailing={<Badge count={3} />}>
          里面的内容
        </AccordionItem>
      </Accordion>
    ),
  },
];

/** 选项卡片的几个位置：前面、标题、说明、下面自己放的 */
const Choices = () => (
  <ChoiceCards label="选项卡片" hideLabel multiple columns={3} defaultValue={["b"]}>
    <ChoiceCard value="a" title="只有标题" />
    <ChoiceCard value="b" title="前面放图标" description="说明文字" leading={<Inbox />} />
    <ChoiceCard
      value="c"
      title="标题很长很长很长很长很长很长很长很长"
      description="说明也很长很长很长很长很长很长很长很长很长很长"
      leading={<FeatureIcon size="sm" icon={<Zap />} />}
    />
    <ChoiceCard value="d" title="下面再放几样" description="说明文字" leading={<Inbox />}>
      <div className="flex flex-wrap gap-2">
        <Tag tone="success">标签</Tag>
        <Tag>标签</Tag>
      </div>
    </ChoiceCard>
    <ChoiceCard value="e" title="前面放头像" leading={<Avatar name="头像" />}>
      <ProgressBar label="进度条" value={40} />
    </ChoiceCard>
    <ChoiceCard value="f" title="禁用" description="说明文字" leading={<Inbox />} disabled>
      <Tag tone="success">标签</Tag>
    </ChoiceCard>
  </ChoiceCards>
);

/** 卡片的三个位置各放不放，一共八种；再往主体里一样样放。整张能点时，右下角的操作和主体里的链接单独点 */
export function InCardsMatrix() {
  const [state, setState] = useState<State>("panel");
  const [picked, setPicked] = useState(0);
  const target = (index: number) =>
    state === "panel"
      ? {}
      : state === "press"
        ? { href: NOWHERE }
        : { onClick: () => setPicked(index), selected: picked === index };
  return (
    <div className="flex flex-col gap-10">
      <Axis label="状态" options={STATES} value={state} onValueChange={setState} />
      <Case label="上边的图、最下面一行、右下角的操作，各放不放">
        <div className="grid grid-cols-1 gap-5 ui-tablet:grid-cols-2 ui-desktop:grid-cols-4">
          {SLOTS.map(({ header, footer, actions }, index) => (
            <Card
              key={index}
              {...target(index)}
              header={header && picture}
              footer={footer && <span className={note}>最下面一行</span>}
              actions={actions && more}
            >
              <div className="flex flex-col gap-1">
                <CardTitle>标题</CardTitle>
                <p className={note}>说明文字</p>
              </div>
            </Card>
          ))}
        </div>
      </Case>
      <Case label="最下面一行放几样，标题很长">
        <div className="grid grid-cols-1 gap-5 ui-tablet:grid-cols-2 ui-desktop:grid-cols-3">
          <Card
            {...target(8)}
            header={picture}
            classNames={{ footer: "flex-wrap" }}
            footer={
              <>
                <AvatarGroup max={2} total={12}>
                  <Avatar name="甲" size="sm" />
                  <Avatar name="乙" size="sm" />
                </AvatarGroup>
                <Tag tone="success">标签</Tag>
                <span className={note}>后面的小字很长很长很长很长</span>
              </>
            }
            actions={
              <>
                {more}
                <IconButton
                  size="sm"
                  icon={<Inbox />}
                  label="3 条没看"
                  badge={<Badge count={3} />}
                />
              </>
            }
          >
            <CardTitle>标题很长很长很长很长很长很长很长很长很长很长很长很长</CardTitle>
          </Card>
          <Card
            {...target(9)}
            footer={
              <Link href={NOWHERE} variant="arrow" className="relative z-1">
                链接
              </Link>
            }
            actions={
              <Button size="md" variant="secondary">
                按钮
              </Button>
            }
          >
            <FeatureIcon icon={<Zap />} />
            <CardTitle>averyveryveryveryveryverylongword</CardTitle>
          </Card>
          <Card {...target(10)} selected={state === "toggle" ? picked === 10 : true}>
            <CardTitle>选中、推荐的那一张</CardTitle>
            <p className={note}>说明文字</p>
          </Card>
        </div>
      </Case>
      <Case label="主体里放的，不能点的卡片">
        <div className="grid grid-cols-1 items-start gap-5 ui-tablet:grid-cols-2 ui-desktop:grid-cols-3">
          {BODIES.map(({ name, node }) => (
            <Card key={name}>
              <CardTitle>{name}</CardTitle>
              {node}
            </Card>
          ))}
          <Card className="ui-tablet:col-span-2">
            <CardTitle>表格</CardTitle>
            <Table
              label="表格"
              columns={[{ title: "名称" }, { title: "数值", align: "end" }, { title: "状态" }]}
              rows={[
                ["第一行", "1,280", <Tag key="tag">标签</Tag>],
                ["第二行", "96", null],
              ]}
            />
          </Card>
        </div>
      </Case>
      <Case label="选项卡片的几个位置">
        <Choices />
      </Case>
    </div>
  );
}
