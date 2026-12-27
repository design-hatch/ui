import {
  Bell,
  Calendar,
  ChevronDown,
  FileText,
  Folder,
  FolderOpen,
  History,
  Inbox,
  LogOut,
  Plus,
  Settings,
  Star,
  UserRound,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, MenuAccount, MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { cx } from "@/components/ui/lib";
import { type Platform, usePlatform } from "@/components/ui/platform";
import { SearchField } from "@/components/ui/search-field";
import {
  Sidebar,
  SidebarAccount,
  SidebarAction,
  type SidebarGroup,
  type SidebarProps,
} from "@/components/ui/sidebar";
import { Splitter } from "@/components/ui/splitter";
import { BackForward, TitleBar } from "@/components/ui/title-bar";
import { WindowFrame } from "@/components/ui/window-frame";

const SIDEBAR_PLATFORMS: [Platform, string][] = [
  ["mac", "macOS"],
  ["windows", "Windows"],
];

const SIDEBAR_GROUPS: readonly SidebarGroup[] = [
  {
    key: "main",
    items: [
      { key: "inbox", label: "收件箱", icon: Inbox, count: 12 },
      { key: "today", label: "今天", icon: Calendar },
      { key: "starred", label: "已收藏", icon: Star },
      { key: "recent", label: "最近使用", icon: History },
    ],
  },
  {
    key: "projects",
    label: "项目",
    action: <IconButton icon={Plus} label="新建项目" size="sm" />,
    items: [
      { key: "plan", label: "项目计划", icon: Folder },
      { key: "design", label: "设计稿", icon: Folder },
      { key: "notes", label: "会议记录", icon: Folder },
    ],
  },
];

const SIDEBAR_STATES: readonly SidebarGroup[] = [
  {
    key: "states",
    label: "各种样子",
    items: [
      { key: "normal", label: "默认", icon: Inbox },
      { key: "selected", label: "选中", icon: Inbox, count: 12 },
      { key: "unread", label: "有新内容", icon: Inbox, unread: 3 },
      { key: "both", label: "总数和新的都有", icon: Inbox, count: 128, unread: 120 },
      { key: "off", label: "禁用", icon: Inbox, disabled: true },
      { key: "long", label: "第三季度市场部与设计部联合活动", icon: Folder, count: 1280 },
    ],
  },
];

const SIDEBAR_FILES: [name: string, depth: number, open?: boolean][] = [
  ["项目资料", 0, true],
  ["会议记录", 1, true],
  ["第一次会议.md", 2],
  ["第二次会议.md", 2],
  ["说明.md", 1],
];

/** 树写好以后换成 Tree，这里只占个位置，点不动 */
const SidebarFiles = () => (
  <ul className="flex flex-col gap-0.5">
    {SIDEBAR_FILES.map(([name, depth, open]) => {
      const Icon = open ? FolderOpen : FileText;
      return (
        <li
          key={name}
          style={{ paddingLeft: 4 + depth * 16 }}
          className="flex min-h-7 items-center gap-1.5 text-ui-sm text-ui-text-primary"
        >
          <ChevronDown
            size={14}
            className={cx("shrink-0 text-ui-text-secondary", !open && "invisible")}
          />
          <Icon size={16} className="shrink-0 text-ui-text-secondary" />
          <span className="truncate">{name}</span>
        </li>
      );
    })}
  </ul>
);

const SIDEBAR_TREE: readonly SidebarGroup[] = [
  {
    key: "files",
    label: "文件",
    action: <IconButton icon={Plus} label="新建文件" size="sm" />,
    content: <SidebarFiles />,
  },
];

/** macOS 上圆钮、前进后退、搜索和通知在侧边栏里，Windows 上在标题栏里 */
function SidebarExample({
  groups = SIDEBAR_GROUPS,
  start = "inbox",
  onCollapsedChange,
  ...rest
}: Partial<SidebarProps> & {
  start?: string;
  onCollapsedChange?: (collapsed: boolean) => void;
}) {
  const mac = usePlatform() === "mac";
  const [current, setCurrent] = useState(start);
  return (
    <Sidebar
      groups={groups}
      current={current}
      onSelect={setCurrent}
      nav={mac && <BackForward onBack={() => {}} />}
      search={mac && <SearchField placeholder="搜索" />}
      onSearch={mac ? () => onCollapsedChange?.(false) : undefined}
      account={
        <DropdownMenu side="top" width="lg" trigger={<SidebarAccount name="张三" />}>
          <MenuAccount name="张三" email="zhangsan@example.com" />
          <MenuDivider />
          <MenuItem icon={UserRound}>个人资料</MenuItem>
          <MenuItem icon={LogOut}>退出登录</MenuItem>
        </DropdownMenu>
      }
      actions={
        <>
          {mac && <SidebarAction icon={Bell} label="通知" />}
          <SidebarAction icon={Settings} label="设置" shortcut="mod+," />
        </>
      }
      {...rest}
    />
  );
}

/** 侧边栏要放在窗口框里：圆钮、平台和有没有焦点都从那里来 */
const SidebarWindow = ({
  platform,
  active,
  className,
  children,
}: {
  platform: Platform;
  active?: boolean;
  className: string;
  children: ReactNode;
}) => (
  <WindowFrame
    platform={platform}
    active={active}
    titleBar={platform === "windows" && <TitleBar title="窗口标题" />}
    className={cx("h-156", className)}
  >
    {children}
  </WindowFrame>
);

/** 收起和展开，再拖一下宽度 */
function SidebarResizable({ platform, name }: { platform: Platform; name: string }) {
  const [collapsed, setCollapsed] = useState(false);
  const [width, setWidth] = useState(208);
  const [open, setOpen] = useState(true);
  return (
    <WindowFrame
      platform={platform}
      titleBar={(platform === "windows" || !open) && <TitleBar title={name} />}
      className="h-130 w-150"
    >
      {open && (
        <SidebarExample
          id={`sidebar-${platform}`}
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          width={width}
        />
      )}
      {open && !collapsed && (
        <Splitter
          label="侧边栏宽度"
          controls={`sidebar-${platform}`}
          value={width}
          min={200}
          max={280}
          defaultValue={208}
          onValueChange={setWidth}
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-3 rounded-ui-xl bg-ui-bg-surface p-4 shadow-ui-sm">
        <Button variant="secondary" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? "展开" : "收成图标栏"}
        </Button>
        <Button variant="secondary" onClick={() => setOpen(!open)}>
          {open ? "整个关掉" : "打开"}
        </Button>
      </div>
    </WindowFrame>
  );
}

export function SidebarDemo() {
  return (
    <div className="flex flex-wrap gap-6">
      {SIDEBAR_PLATFORMS.map(([platform, name]) => (
        <SidebarResizable key={name} platform={platform} name={name} />
      ))}
      {SIDEBAR_PLATFORMS.map(([platform, name]) => (
        <SidebarWindow key={name} platform={platform} className="w-190">
          <SidebarExample />
          <SidebarExample groups={SIDEBAR_TREE} />
          <SidebarExample collapsed />
          <SidebarExample collapsed groups={SIDEBAR_STATES} start="selected" />
        </SidebarWindow>
      ))}
      <SidebarWindow platform="mac" className="w-115">
        <SidebarExample groups={SIDEBAR_STATES} start="selected" />
        <Sidebar
          groups={[{ key: "outline", label: "大纲", items: SIDEBAR_GROUPS[1]?.items }]}
          current="design"
        />
      </SidebarWindow>
      <SidebarWindow platform="mac" active={false} className="w-85">
        <SidebarExample groups={SIDEBAR_STATES} start="selected" />
        <SidebarExample collapsed />
      </SidebarWindow>
    </div>
  );
}
