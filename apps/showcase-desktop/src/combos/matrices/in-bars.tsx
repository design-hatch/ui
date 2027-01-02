import {
  ArrowLeft,
  Bell,
  Bold,
  CircleAlert,
  Copy,
  Italic,
  LayoutGrid,
  Link2,
  List,
  ListFilter,
  PanelRight,
  RefreshCw,
  Settings,
  Trash2,
  Underline,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { Avatar } from "@ui/desktop/avatar";
import { Badge } from "@ui/desktop/badge";
import { Breadcrumb } from "@ui/desktop/breadcrumb";
import { Button } from "@ui/desktop/button";
import { MenuItem } from "@ui/desktop/dropdown-menu";
import { FloatingBar, type FloatingBarProps } from "@ui/desktop/floating-bar";
import { IconButton } from "@ui/desktop/icon-button";
import { Kbd } from "@ui/desktop/kbd";
import { Link } from "@ui/desktop/link";
import { MenuBar, type MenuBarProps } from "@ui/desktop/menu-bar";
import { NumberField } from "@ui/desktop/number-field";
import type { Platform } from "@ui/desktop/platform";
import { SearchField } from "@ui/desktop/search-field";
import { SegmentedControl } from "@ui/desktop/segmented-control";
import { SelectField } from "@ui/desktop/select-field";
import { SplitButton } from "@ui/desktop/split-button";
import { StatusBar, StatusBarItem, StatusBarProgress } from "@ui/desktop/status-bar";
import { Switch } from "@ui/desktop/switch";
import { Tag } from "@ui/desktop/tag";
import { BackForward, TitleBar, type TitleBarProps } from "@ui/desktop/title-bar";
import { Toolbar, type ToolbarProps, type ToolbarTool } from "@ui/desktop/toolbar";
import { WindowFrame } from "@ui/desktop/window-frame";
import { BrandLogo } from "../../components/brand-logo";
import { Axis, Case, CHOICES } from "../matrix";

const FOCUS = [
  { value: "yes", label: "有焦点" },
  { value: "no", label: "没有焦点" },
] as const;

const PLATFORMS: readonly { platform: Platform; name: string }[] = [
  { platform: "mac", name: "macOS" },
  { platform: "windows", name: "Windows" },
];

const nothing = () => {};
const LONG = "标题很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长很长";

const menus = (...labels: string[]) =>
  labels.map((label) => ({ label, content: <MenuItem>第一项</MenuItem> }));
const MENUS = menus("文件", "编辑", "视图", "窗口");
const MANY_MENUS = menus("文件", "编辑", "视图", "插入", "格式", "工具", "窗口", "帮助");

const icons = (
  <>
    <IconButton icon={Bell} label="通知" badge={<Badge count={3} />} />
    <IconButton icon={Settings} label="设置" />
  </>
);
const search = <SearchField placeholder="搜索" shortcut="mod+f" className="w-60" />;

/** 左边、中间、右边各放什么。menus 只在 Windows 上放，macOS 的菜单在屏幕顶部 */
const TITLE_BARS: readonly ({ name: string; menus?: MenuBarProps["menus"] } & TitleBarProps)[] = [
  { name: "只有标题", title: "标题" },
  { name: "标题很长，右边图标", title: LONG, trailing: icons },
  { name: "前进后退", title: "标题", leading: <BackForward />, size: "lg" },
  { name: "菜单栏，中间搜索框，右边图标", menus: MENUS, children: search, trailing: icons },
  {
    name: "中间分段按钮，右边头像",
    title: "标题",
    leading: <BackForward onBack={nothing} />,
    children: <SegmentedControl label="分段按钮" options={CHOICES} defaultValue="one" />,
    trailing: <Avatar name="张三" size="sm" badge={<Badge />} />,
  },
  {
    name: "面包屑，右边标签和按钮",
    title: <Breadcrumb items={[{ label: "第一级", onSelect: nothing }, { label: "第二级" }]} />,
    size: "lg",
    trailing: (
      <div className="flex items-center gap-2">
        <Tag>标签</Tag>
        <Button variant="secondary">次要</Button>
        <Button>主要</Button>
      </div>
    ),
  },
  {
    name: "标题很长，每处都放",
    title: LONG,
    menus: MENUS,
    leading: <BackForward onBack={nothing} onForward={nothing} />,
    children: search,
    trailing: icons,
  },
  { name: "菜单很多，中间搜索框", title: "标题", menus: MANY_MENUS, children: search },
  {
    name: "菜单很多，中间分段按钮，右边图标",
    title: "标题",
    menus: MANY_MENUS,
    children: <SegmentedControl label="分段按钮" options={CHOICES} defaultValue="one" />,
    trailing: icons,
  },
];

const TOOLS: readonly ToolbarTool[] = [
  { key: "list", icon: List, label: "列表", selected: true },
  { key: "grid", icon: LayoutGrid, label: "宫格", selected: false },
  { key: "filter", icon: ListFilter, label: "筛选", menu: <MenuItem>第一项</MenuItem> },
  { key: "copy", icon: Copy, label: "创建副本", disabled: true },
  { key: "remove", icon: Trash2, label: "删除" },
  { key: "panel", icon: PanelRight, label: "检查器", selected: true, pinned: true },
];

const TOOLBARS: readonly ({ name: string } & ToolbarProps)[] = [
  { name: "标题和数量", title: "标题", badge: 128 },
  {
    name: "标题后面徽标，右边按钮",
    title: "标题",
    badge: <Badge count={3} />,
    actions: <Actions />,
  },
  {
    name: "返回、面包屑、标签、工具",
    leading: <IconButton icon={ArrowLeft} label="返回" size="lg" />,
    title: <Breadcrumb items={[{ label: "第一级", onSelect: nothing }, { label: "第二级" }]} />,
    badge: <Tag tone="success">标签</Tag>,
    tools: TOOLS,
  },
  {
    name: "分段按钮、工具、按钮",
    title: "标题",
    children: (
      <SegmentedControl label="分段按钮" options={CHOICES} defaultValue="one" variant="elevated" />
    ),
    tools: TOOLS,
    actions: <Button size="lg">主要</Button>,
  },
  {
    name: "搜索框、选择框、拆分按钮",
    title: "标题",
    children: (
      <>
        {search}
        <SelectField
          label="选择框"
          hideLabel
          options={CHOICES}
          defaultValue="one"
          className="w-28"
        />
      </>
    ),
    actions: (
      <SplitButton size="lg" menu={<MenuItem>另一种</MenuItem>}>
        拆分按钮
      </SplitButton>
    ),
  },
  {
    name: "标题很长，每处都放",
    leading: <IconButton icon={ArrowLeft} label="返回" size="lg" variant="subtle" />,
    title: LONG,
    badge: "已保存",
    children: <Switch aria-label="开关" defaultChecked />,
    tools: TOOLS,
    actions: <Actions />,
  },
];

function Actions() {
  return (
    <>
      <Button size="lg" variant="ghost">
        文字
      </Button>
      <Button size="lg" variant="secondary">
        次要
      </Button>
      <Button size="lg">主要</Button>
    </>
  );
}

const STATUS_BARS: readonly { name: string; children?: ReactNode; trailing?: ReactNode }[] = [
  {
    name: "文字、图标、出错的按钮",
    children: (
      <>
        <StatusBarItem>128 项</StatusBarItem>
        <StatusBarItem icon={RefreshCw}>正在同步</StatusBarItem>
        <StatusBarItem icon={CircleAlert} tone="error" onClick={nothing}>
          没有成功，点按重试
        </StatusBarItem>
      </>
    ),
    trailing: <StatusBarItem onClick={nothing}>100%</StatusBarItem>,
  },
  {
    name: "进度、键帽、标签、徽标、链接",
    children: (
      <>
        <StatusBarItem>128 项</StatusBarItem>
        <Badge tone="neutral" count={12} />
        <Tag>标签</Tag>
        <StatusBarItem>{LONG}</StatusBarItem>
      </>
    ),
    trailing: (
      <>
        <Kbd shortcut="mod+k" />
        <Link href="#top" className="text-ui-xs">
          链接
        </Link>
        <StatusBarItem>40%</StatusBarItem>
        <StatusBarProgress label="进度" value={40} />
        <IconButton icon={Settings} label="设置" size="sm" />
      </>
    ),
  },
];

const FORMAT: readonly ToolbarTool[] = [
  { key: "bold", icon: Bold, label: "加粗", selected: true },
  { key: "italic", icon: Italic, label: "斜体", selected: false },
  { key: "underline", icon: Underline, label: "下划线", disabled: true },
];
const MORE: readonly ToolbarTool[] = [
  { key: "link", icon: Link2, label: "链接" },
  { key: "copy", icon: Copy, label: "创建副本" },
  { key: "filter", icon: ListFilter, label: "筛选", menu: <MenuItem>第一项</MenuItem> },
];

const FLOATING_BARS: readonly ({ name: string } & Omit<FloatingBarProps, "label">)[] = [
  {
    name: "选择框和工具",
    groups: [
      {
        key: "style",
        content: (
          <SelectField
            label="选择框"
            hideLabel
            options={CHOICES}
            defaultValue="one"
            className="w-28"
          />
        ),
      },
      { key: "format", tools: FORMAT },
      { key: "insert", tools: MORE },
    ],
    more: <MenuItem>第一项</MenuItem>,
  },
  {
    name: "数字框、分段按钮、按钮",
    groups: [
      {
        key: "size",
        content: <NumberField compact label="大小" defaultValue={12} className="w-16" />,
      },
      {
        key: "segment",
        content: <SegmentedControl label="分段按钮" options={CHOICES} defaultValue="one" />,
      },
      {
        key: "action",
        content: (
          <div className="flex items-center gap-2">
            <Button variant="ghost">文字</Button>
            <Button variant="secondary">次要</Button>
            <Button>主要</Button>
          </div>
        ),
      },
    ],
  },
];

/** 一个平台的几条栏，都放在窗口框里，和页面里一样宽窄、一样让位 */
function Bars({ platform, active }: { platform: Platform; active: boolean }) {
  const windows = platform === "windows";
  return (
    <>
      {TITLE_BARS.map(({ name, menus, leading, ...bar }) => (
        <Case key={name} label={`标题栏：${name}`}>
          <WindowFrame
            platform={platform}
            active={active}
            className="h-24 w-full"
            titleBar={
              <TitleBar
                {...bar}
                leading={
                  windows ? (
                    <>
                      <BrandLogo type="mark" size={16} />
                      {menus && <MenuBar menus={menus} />}
                      {leading}
                    </>
                  ) : (
                    leading
                  )
                }
              />
            }
          >
            <div className="flex-1 rounded-ui-xl bg-ui-bg-surface shadow-ui-sm" />
          </WindowFrame>
        </Case>
      ))}
      <Case label="工具栏、状态栏和悬浮工具条">
        <WindowFrame platform={platform} active={active} className="h-fit w-full">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            {TOOLBARS.map(({ name, ...bar }) => (
              <Case key={name} label={name}>
                <Toolbar {...bar} />
              </Case>
            ))}
            {STATUS_BARS.map(({ name, ...bar }) => (
              <div
                key={name}
                className="flex flex-col overflow-clip rounded-ui-xl bg-ui-bg-surface ground-ui-surface shadow-ui-sm"
              >
                <p className="p-3 text-ui-xs text-ui-text-secondary">{name}</p>
                <StatusBar {...bar} />
              </div>
            ))}
            {FLOATING_BARS.map(({ name, ...bar }) => (
              <div
                key={name}
                className="flex flex-col gap-3 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-3 shadow-ui-sm"
              >
                <p className="text-ui-xs text-ui-text-secondary">{name}</p>
                <FloatingBar label={name} {...bar} />
              </div>
            ))}
          </div>
        </WindowFrame>
      </Case>
    </>
  );
}

/** 四种栏在两个平台上各放什么。栏的宽窄跟着窗口走，窗口变窄时看先收哪个、有没有挤到一起 */
export function InBarsMatrix() {
  const [focus, setFocus] = useState<"yes" | "no">("yes");
  return (
    <div className="flex flex-col gap-8">
      <Axis label="窗口" options={FOCUS} value={focus} onValueChange={setFocus} />
      {PLATFORMS.map(({ platform, name }) => (
        <Case key={platform} label={name} className="gap-4">
          <Bars platform={platform} active={focus === "yes"} />
        </Case>
      ))}
    </div>
  );
}
