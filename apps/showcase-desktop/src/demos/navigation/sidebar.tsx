import {
  Bell,
  ChevronDown,
  Ellipsis,
  FileText,
  Folder,
  FolderOpen,
  Inbox,
  LogOut,
  Pencil,
  Plus,
  Settings,
  Trash2,
  UserRound,
} from "lucide-react";
import { createContext, type ReactNode, use, useState } from "react";
import { Avatar } from "@ui/desktop/avatar";
import { Badge } from "@ui/desktop/badge";
import { Button } from "@ui/desktop/button";
import { DropdownMenu, MenuDivider, MenuItem } from "@ui/desktop/dropdown-menu";
import { IconButton } from "@ui/desktop/icon-button";
import { cx, focusInner, focusOuter, type IconComponent, layer, layerHover } from "@ui/desktop/lib";
import { type Platform, usePlatform } from "@ui/desktop/platform";
import { SearchField } from "@ui/desktop/search-field";
import {
  Sidebar,
  SidebarAction,
  SidebarGroup,
  SidebarItem,
  type SidebarItemProps,
  type SidebarProps,
  SidebarSearch,
  useSidebarCollapsed,
} from "@ui/desktop/sidebar";
import { Splitter } from "@ui/desktop/splitter";
import { BackForward, TitleBar } from "@ui/desktop/title-bar";
import { WindowFrame } from "@ui/desktop/window-frame";
import { MenuAccount } from "../../components/app-sidebar";
import { NAVIGATION } from "../../samples/navigation";

const SIDEBAR_PLATFORMS: [Platform, string][] = [
  ["mac", "macOS"],
  ["windows", "Windows"],
];

/** 现在在哪一项 */
const SidebarPlace = createContext<[string, (key: string) => void]>(["", () => {}]);

/** 主导航固定在上面，项目那几个一起滚动 */
function SidebarPinned() {
  const [current, setCurrent] = use(SidebarPlace);
  return (
    <SidebarGroup>
      {NAVIGATION[0]?.items?.map(({ key, label, icon, count }) => (
        <SidebarItem
          key={key}
          icon={icon}
          selected={key === current}
          onClick={() => setCurrent(key)}
          badge={count !== undefined && <Badge tone="neutral" count={count} />}
        >
          {label}
        </SidebarItem>
      ))}
    </SidebarGroup>
  );
}

function SidebarProjects({ title = "项目" }: { title?: string }) {
  const [current, setCurrent] = use(SidebarPlace);
  return (
    <SidebarGroup
      title={title}
      actions={title === "项目" && <IconButton icon={Plus} label="新建项目" size="sm" />}
    >
      {NAVIGATION[1]?.items?.map(({ key, label, icon }) => (
        <SidebarItem
          key={key}
          icon={icon}
          selected={key === current}
          onClick={() => setCurrent(key)}
        >
          {label}
        </SidebarItem>
      ))}
    </SidebarGroup>
  );
}

const SIDEBAR_STATES: readonly (Omit<SidebarItemProps, "children" | "icon"> & {
  key: string;
  label: string;
  icon?: IconComponent;
})[] = [
  { key: "normal", label: "默认" },
  { key: "selected", label: "选中", badge: <Badge tone="neutral" count={12} /> },
  { key: "unread", label: "有新内容", badge: <Badge count={3} /> },
  {
    key: "both",
    label: "总数和新的都有",
    badge: (
      <>
        <Badge tone="neutral" count={128} />
        <Badge count={120} />
      </>
    ),
  },
  { key: "off", label: "禁用", disabled: true },
  {
    key: "long",
    label: "第三季度市场部与设计部联合活动",
    icon: Folder,
    badge: <Badge tone="neutral" count={1280} />,
  },
];

function SidebarStates() {
  const [current, setCurrent] = use(SidebarPlace);
  return (
    <SidebarGroup title="各种样子">
      {SIDEBAR_STATES.map(({ key, label, icon = Inbox, ...item }) => (
        <SidebarItem
          key={key}
          icon={icon}
          selected={key === current}
          onClick={() => setCurrent(key)}
          {...item}
        >
          {label}
        </SidebarItem>
      ))}
    </SidebarGroup>
  );
}

/** 行尾带“更多”：鼠标移上去、键盘停到时出现 */
function SidebarPlaces() {
  const [current, setCurrent] = use(SidebarPlace);
  return (
    <SidebarGroup title="能管理的">
      {["读书会", "跑步小组", "第三季度市场部与设计部联合活动"].map((name) => (
        <SidebarItem
          key={name}
          icon={Folder}
          selected={name === current}
          onClick={() => setCurrent(name)}
          actions={
            <DropdownMenu
              align="end"
              trigger={<IconButton icon={Ellipsis} label={`“${name}”的更多操作`} size="sm" />}
            >
              <MenuItem icon={Pencil}>重命名</MenuItem>
              <MenuItem icon={Trash2} danger>
                删除
              </MenuItem>
            </DropdownMenu>
          }
        >
          {name}
        </SidebarItem>
      ))}
    </SidebarGroup>
  );
}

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

/** 底部的账号，图标栏里只剩头像 */
function SidebarMe() {
  const collapsed = useSidebarCollapsed();
  return (
    <DropdownMenu
      side="top"
      width="lg"
      trigger={
        <button
          type="button"
          aria-label="账号，张三"
          className={cx(
            "flex shrink-0 cursor-default items-center text-ui-sm font-ui-medium text-ui-text-primary select-none",
            collapsed
              ? cx("rounded-ui-full", focusOuter)
              : cx(
                  "min-h-10 min-w-0 flex-1 gap-2 rounded-ui-md px-2",
                  layer,
                  layerHover,
                  focusInner,
                ),
          )}
        >
          <Avatar name="张三" size={collapsed ? "md" : "sm"} />
          {!collapsed && <span className="truncate">张三</span>}
        </button>
      }
    >
      <MenuAccount name="张三" email="zhangsan@example.com" />
      <MenuDivider />
      <MenuItem icon={UserRound}>个人资料</MenuItem>
      <MenuItem icon={LogOut}>退出登录</MenuItem>
    </DropdownMenu>
  );
}

/** 展开时账号在左边，图标栏里在最下面 */
function SidebarBottom() {
  const collapsed = useSidebarCollapsed();
  const mac = usePlatform() === "mac";
  const parts = [
    <SidebarMe key="me" />,
    <div
      key="actions"
      className={cx("flex shrink-0", collapsed ? "flex-col gap-1" : "ml-auto gap-2 pr-1")}
    >
      {mac && <SidebarAction icon={Bell} label="通知" />}
      <SidebarAction icon={Settings} label="设置" shortcut="mod+," />
    </div>,
  ];
  return collapsed ? parts.reverse() : parts;
}

/** macOS 上圆钮、前进后退、搜索和通知在侧边栏里，Windows 上在标题栏里 */
function SidebarExample({
  start = "inbox",
  onCollapsedChange,
  children,
  ...rest
}: Pick<SidebarProps, "id" | "collapsed" | "width" | "children"> & {
  start?: string;
  onCollapsedChange?: (collapsed: boolean) => void;
}) {
  const mac = usePlatform() === "mac";
  return (
    <SidebarPlace value={useState(start)}>
      <Sidebar
        titleBar={mac && <BackForward onBack={() => {}} />}
        header={
          mac && (
            <SidebarSearch onExpand={() => onCollapsedChange?.(false)}>
              <SearchField placeholder="搜索" shortcut="mod+f" />
            </SidebarSearch>
          )
        }
        pinned={!children && <SidebarPinned />}
        footer={<SidebarBottom />}
        {...rest}
      >
        {children ?? <SidebarProjects />}
      </Sidebar>
    </SidebarPlace>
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
    className={className}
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
      <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-3 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-4 shadow-ui-sm">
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
        <SidebarWindow key={name} platform={platform} className="h-156 w-190">
          <SidebarExample />
          <SidebarExample>
            <SidebarGroup
              title="文件"
              actions={<IconButton icon={Plus} label="新建文件" size="sm" />}
            >
              <SidebarFiles />
            </SidebarGroup>
          </SidebarExample>
          <SidebarExample collapsed />
          <SidebarExample collapsed start="selected">
            <SidebarStates />
          </SidebarExample>
        </SidebarWindow>
      ))}
      {/* 窗口最矮的时候：主导航和最下面一组不动，只有项目能滚 */}
      {SIDEBAR_PLATFORMS.map(([platform, name]) => (
        <SidebarWindow key={name} platform={platform} className="h-120 w-85">
          <SidebarExample start="meetings" />
          <SidebarExample collapsed start="meetings" />
        </SidebarWindow>
      ))}
      <SidebarWindow platform="mac" className="h-156 w-115">
        <SidebarExample start="selected">
          <SidebarStates />
        </SidebarExample>
        <SidebarPlace value={["design", () => {}]}>
          <Sidebar>
            <SidebarProjects title="大纲" />
          </Sidebar>
        </SidebarPlace>
      </SidebarWindow>
      <SidebarWindow platform="mac" active={false} className="h-156 w-85">
        <SidebarExample start="selected">
          <SidebarStates />
        </SidebarExample>
        <SidebarExample collapsed />
      </SidebarWindow>
      <SidebarWindow platform="mac" className="h-90 w-85">
        <SidebarExample start="读书会">
          <SidebarPlaces />
        </SidebarExample>
        <SidebarExample collapsed start="读书会">
          <SidebarPlaces />
        </SidebarExample>
      </SidebarWindow>
    </div>
  );
}
