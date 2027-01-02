import { ArrowLeft, Bell, Columns3, Ellipsis, ListFilter, Menu, Plus, Search } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Avatar } from "@ui/admin/avatar";
import { AvatarGroup } from "@ui/admin/avatar-group";
import { Badge } from "@ui/admin/badge";
import { Breadcrumb } from "@ui/admin/breadcrumb";
import { BulkActionBar } from "@ui/admin/bulk-action-bar";
import { Button } from "@ui/admin/button";
import { DateField } from "@ui/admin/date-field";
import { Divider } from "@ui/admin/divider";
import { DropdownMenu, MenuItem } from "@ui/admin/dropdown-menu";
import { FilterBar } from "@ui/admin/filter-bar";
import { IconButton } from "@ui/admin/icon-button";
import { Link } from "@ui/admin/link";
import { MultiSelect } from "@ui/admin/multi-select";
import { PageHeader } from "@ui/admin/page-header";
import { SearchButton, SearchField } from "@ui/admin/search-field";
import { SegmentedControl } from "@ui/admin/segmented-control";
import { SelectField } from "@ui/admin/select-field";
import { Steps } from "@ui/admin/steps";
import { Switch } from "@ui/admin/switch";
import { TableToolbar } from "@ui/admin/table-toolbar";
import { Tabs } from "@ui/admin/tabs";
import { Tag } from "@ui/admin/tag";
import { TopActions, TopBar, TopMenu } from "@ui/admin/top-bar";
import { Case, nothing } from "../matrix";

const HERE = "/component/in-bars";
const OPTIONS = [
  { value: "a", label: "选项一" },
  { value: "b", label: "选项二" },
] as const;
const TABS = [
  { value: "a", label: "第一页", badge: 128 },
  { value: "b", label: "第二页", badge: 3 },
  { value: "c", label: "第三页" },
] as const;

const back = <IconButton icon={ArrowLeft} label="返回" />;
const more = <IconButton variant="outline" icon={Ellipsis} label="更多" />;
const crumbs = (
  <Breadcrumb items={[{ label: "第一级", href: HERE }, { label: "第二级" }, { label: "当前页" }]} />
);
const actions = (
  <TopActions>
    <IconButton icon={Bell} label="通知" badge={<Badge count={3} />} />
    <DropdownMenu align="end" trigger={<IconButton icon={Ellipsis} label="更多" />}>
      <MenuItem>操作</MenuItem>
    </DropdownMenu>
    <Avatar name="头像" labelled />
  </TopActions>
);
const buttons = (
  <>
    <Button variant="outline">次要</Button>
    <Button icon={Plus}>主要</Button>
  </>
);
const tabs = (variant: "pill" | "bar") => (
  <Tabs variant={variant} label="标签页" items={TABS} value="a" onValueChange={nothing} />
);

/** 条是铺满一行的，这里描一圈看得出到哪里 */
const Edge = ({ children }: { children: ReactNode }) => (
  <div className="outline-1 outline-ui-border-subtle outline-dashed">{children}</div>
);

function TopBars() {
  return (
    <>
      <Case label="面包屑，右边图标按钮和头像">
        <Edge>
          <TopBar trailing={actions}>{crumbs}</TopBar>
        </Edge>
      </Case>
      <Case label="左边菜单按钮，标题，右边搜索">
        <Edge>
          <TopBar
            leading={<IconButton icon={Menu} label="打开菜单" />}
            title="标题很长很长很长很长很长很长很长"
            trailing={
              <>
                <IconButton icon={Search} label="搜索" />
                <IconButton icon={Bell} label="通知" badge={<Badge />} />
              </>
            }
          />
        </Edge>
      </Case>
      <Case label="顶部导航，右边搜索框">
        <Edge>
          <TopBar
            leading={<span className="shrink-0 font-ui-semibold">名称</span>}
            trailing={
              <>
                <SearchButton placeholder="搜索" shortcut="mod+k" className="w-50 max-md:hidden" />
                {actions}
              </>
            }
          >
            <TopMenu
              items={["第一项", "第二项", "第三项", "第四项"].map((label) => ({
                key: label,
                label,
                href: HERE,
              }))}
              current="第一项"
            />
          </TopBar>
        </Edge>
      </Case>
      <Case label="中间放分段控件，右边放按钮、开关">
        <Edge>
          <TopBar
            leading={back}
            trailing={
              <>
                <Switch aria-label="开关" checked onCheckedChange={nothing} />
                <Button size="sm">按钮</Button>
              </>
            }
          >
            <SegmentedControl
              aria-label="分段控件"
              options={OPTIONS}
              value="a"
              onValueChange={nothing}
            />
          </TopBar>
        </Edge>
      </Case>
    </>
  );
}

function Headers() {
  return (
    <>
      <Case label="通栏：标题、按钮">
        <Edge>
          <PageHeader variant="bar" title="标题" actions={buttons} />
        </Edge>
      </Case>
      <Case label="通栏：返回、标签、带底色的标签页">
        <Edge>
          <PageHeader
            variant="bar"
            leading={back}
            title="标题"
            badge={<Tag tone="info">标签</Tag>}
            actions={buttons}
          >
            {tabs("pill")}
          </PageHeader>
        </Edge>
      </Case>
      {/* 下划线的标签页自己有一条线，接在通栏下面，不放进去 */}
      <Case label="通栏：右边图标按钮，下面接一条标签页">
        <Edge>
          <PageHeader variant="bar" title="标题" actions={more} />
          {tabs("bar")}
        </Edge>
      </Case>
      <Case label="通栏：步骤条">
        <Edge>
          <PageHeader variant="bar" title="标题" actions={<Button>下一步</Button>}>
            <Steps
              items={[{ title: "第一步" }, { title: "第二步" }, { title: "第三步" }]}
              current={1}
              className="w-full"
            />
          </PageHeader>
        </Edge>
      </Case>
      <Case label="通栏：标题很长">
        <Edge>
          <PageHeader
            variant="bar"
            leading={back}
            title="标题很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长"
            badge={<Tag>标签</Tag>}
            actions={buttons}
          />
        </Edge>
      </Case>
      <Case label="放在页面里：只有标题">
        <PageHeader title="标题" />
      </Case>
      <Case label="放在页面里：说明、按钮">
        <PageHeader title="标题" description="一句说明，能做什么。" actions={buttons} />
      </Case>
      <Case label="放在页面里：返回、标签、头像组、分段控件">
        <PageHeader
          leading={back}
          title="标题"
          badge={<Tag tone="success">标签</Tag>}
          description={<Link href={HERE}>说明里放链接</Link>}
          actions={
            <>
              <AvatarGroup max={2}>
                <Avatar name="一" />
                <Avatar name="二" />
                <Avatar name="三" />
              </AvatarGroup>
              <SegmentedControl
                aria-label="分段控件"
                options={OPTIONS}
                value="a"
                onValueChange={nothing}
              />
              {more}
            </>
          }
        />
      </Case>
      <Case label="放在页面里：标题很长">
        <PageHeader
          leading={back}
          title="标题很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长"
          badge={<Tag>标签</Tag>}
          actions={buttons}
        />
      </Case>
    </>
  );
}

function Toolbars() {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<("a" | "b")[]>([]);
  const search = (
    <SearchField placeholder="搜索" value={query} onValueChange={setQuery} className="w-60" />
  );
  const icons = (
    <>
      <IconButton icon={Columns3} label="列设置" />
      <IconButton icon={Ellipsis} label="更多" badge={<Badge />} />
    </>
  );
  const filters = (
    <>
      <SelectField
        label="单选"
        options={OPTIONS}
        value="a"
        onValueChange={nothing}
        className="w-36"
      />
      <MultiSelect
        variant="filter"
        label="多选"
        options={OPTIONS}
        value={picked}
        onValueChange={setPicked}
        className="w-36"
      />
      <DateField
        type="range"
        aria-label="日期"
        value={null}
        onValueChange={nothing}
        className="w-63"
      />
    </>
  );
  return (
    <>
      <Case label="通栏：搜索、三种筛选、图标按钮">
        <Edge>
          <TableToolbar actions={icons}>
            {search}
            {filters}
          </TableToolbar>
        </Edge>
      </Case>
      <Case label="放在页面里：搜索、更多筛选、分段控件、按钮">
        <TableToolbar
          variant="plain"
          actions={
            <>
              <SegmentedControl
                aria-label="分段控件"
                options={OPTIONS}
                value="a"
                onValueChange={nothing}
              />
              {icons}
              <Divider orientation="vertical" className="h-4" />
              {buttons}
            </>
          }
        >
          {search}
          <Button variant="outline" icon={ListFilter}>
            更多筛选 2
          </Button>
        </TableToolbar>
      </Case>
      <Case label="放在页面里：下面一排筛选条件">
        <TableToolbar variant="plain" actions={icons}>
          {search}
          <FilterBar
            className="w-full"
            conditions={[
              { key: "a", field: "字段一", value: "选项一" },
              { key: "b", field: "字段二", value: ["选项一", "选项二"] },
            ]}
            fields={[{ key: "c", label: "字段三" }]}
            onRemove={nothing}
            onAdd={nothing}
            onClear={nothing}
          />
        </TableToolbar>
      </Case>
      <Case label="批量操作栏：按钮">
        <BulkActionBar count={3} onClear={nothing}>
          <Button size="sm" variant="outline">
            操作一
          </Button>
          <Button size="sm" variant="danger">
            删除
          </Button>
        </BulkActionBar>
      </Case>
      <Case label="批量操作栏：能选全部，还有下拉、菜单和加载中">
        <BulkActionBar count={20} total={1284} onSelectAll={nothing} onClear={nothing}>
          <SelectField
            size="sm"
            label="改成"
            options={OPTIONS}
            value="a"
            onValueChange={nothing}
            className="w-32"
          />
          <Button size="sm" variant="secondary" loading>
            处理中
          </Button>
          <DropdownMenu trigger={<IconButton size="sm" icon={Ellipsis} label="更多" />}>
            <MenuItem>操作</MenuItem>
          </DropdownMenu>
        </BulkActionBar>
      </Case>
    </>
  );
}

/** 顶部栏、页头、工具栏、批量操作栏里放各种东西：高度对不对得齐，窄了怎么换行、谁先让 */
export function InBarsMatrix() {
  return (
    <div className="flex flex-col gap-6">
      <TopBars />
      <Headers />
      <Toolbars />
    </div>
  );
}
