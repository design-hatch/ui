import { ArrowUpDown, CloudCheck, ListFilter, PanelLeft, PanelRight, Plus } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Badge } from "@ui/desktop/badge";
import { Button } from "@ui/desktop/button";
import { MenuItem } from "@ui/desktop/dropdown-menu";
import { IconButton } from "@ui/desktop/icon-button";
import { MenuBar } from "@ui/desktop/menu-bar";
import { type Platform, usePlatform } from "@ui/desktop/platform";
import { ScrollArea } from "@ui/desktop/scroll-bar";
import { SearchField } from "@ui/desktop/search-field";
import { Sidebar, SidebarGroup, SidebarItem, SidebarSearch } from "@ui/desktop/sidebar";
import { Splitter } from "@ui/desktop/splitter";
import { StatusBar, StatusBarItem } from "@ui/desktop/status-bar";
import { BackForward, TitleBar } from "@ui/desktop/title-bar";
import { Toolbar } from "@ui/desktop/toolbar";
import { WindowFrame, type WindowFrameProps } from "@ui/desktop/window-frame";
import { BrandLogo } from "../../components/brand-logo";
import { NAVIGATION } from "../../samples/navigation";

const windowFrameCard = "rounded-ui-xl bg-ui-bg-surface ground-ui-surface shadow-ui-sm";

const WindowFrameMenus = () => (
  <MenuBar
    menus={[
      { label: "文件(F)", content: <MenuItem>新建窗口(N)</MenuItem> },
      { label: "编辑(E)", content: <MenuItem>全选(A)</MenuItem> },
      { label: "查看(V)", content: <MenuItem>放大(I)</MenuItem> },
    ]}
  />
);

/** 只看外框，里面放一张空的卡片 */
const WindowFrameEmpty = ({
  label,
  className = "h-55 w-90",
  ...frame
}: { label: string } & Omit<WindowFrameProps, "children">) => (
  <WindowFrame {...frame} className={className}>
    <p
      className={`flex flex-1 items-center justify-center text-ui-xs text-ui-text-secondary ${windowFrameCard}`}
    >
      {label}
    </p>
  </WindowFrame>
);

/** 最大化和全屏没有描边和影子，垫一块深一点的底才看得出边在哪 */
const WindowFrameScreen = ({ children }: { children: ReactNode }) => (
  <div className="bg-ui-bg-sunken p-4">{children}</div>
);

/** 几个组件拼成一个窗口：拖两条缝，开关两边的栏，双击最上面的空白处最大化 */
function WindowFrameApp({ platform }: { platform: Platform }) {
  const mac = platform === "mac";
  const [current, setCurrent] = useState("inbox");
  const [sidebar, setSidebar] = useState(true);
  const [inspector, setInspector] = useState(true);
  const [left, setLeft] = useState(208);
  const [right, setRight] = useState(240);
  const [maximized, setMaximized] = useState(false);
  const merged = mac && sidebar;
  const title = NAVIGATION.flatMap(({ items = [] }) => items).find(({ key }) => key === current);
  const groups = NAVIGATION.map(({ key, label, items = [] }) => (
    <SidebarGroup key={key} title={label}>
      {items.map((item) => (
        <SidebarItem
          key={item.key}
          icon={item.icon}
          selected={item.key === current}
          onClick={() => setCurrent(item.key)}
          badge={item.count && <Badge tone="neutral" count={item.count} />}
        >
          {item.label}
        </SidebarItem>
      ))}
    </SidebarGroup>
  ));
  const toggle = (
    <IconButton
      icon={PanelLeft}
      label={sidebar ? "隐藏侧边栏" : "显示侧边栏"}
      onClick={() => setSidebar(!sidebar)}
    />
  );
  return (
    <WindowFrame
      platform={platform}
      maximized={maximized}
      onMaximizedChange={setMaximized}
      titleBar={
        !merged && (
          <TitleBar
            leading={
              <>
                {platform === "windows" && <BrandLogo type="mark" size={16} />}
                <BackForward onBack={() => {}} />
              </>
            }
            trailing={toggle}
          >
            <SearchField
              placeholder="搜索"
              className={platform === "mac" ? "w-70" : "w-60 @max-[750px]/window:w-50"}
            />
          </TitleBar>
        )
      }
      menuBar={<WindowFrameMenus />}
      className={maximized ? "h-140 w-full" : "h-120 w-250 max-w-full"}
    >
      {sidebar && (
        <>
          <Sidebar
            id={`window-frame-sidebar-${platform}`}
            width={left}
            titleBar={merged && toggle}
            header={
              merged && (
                <SidebarSearch>
                  <SearchField placeholder="搜索" />
                </SidebarSearch>
              )
            }
            pinned={groups[0]}
          >
            {groups.slice(1)}
          </Sidebar>
          <Splitter
            label="侧边栏宽度"
            controls={`window-frame-sidebar-${platform}`}
            value={left}
            min={200}
            max={280}
            defaultValue={208}
            onValueChange={setLeft}
          />
        </>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <Toolbar
          title={title?.label}
          badge={128}
          tools={[
            { key: "filter", icon: ListFilter, label: "筛选" },
            { key: "sort", icon: ArrowUpDown, label: "排序" },
            {
              key: "inspector",
              icon: PanelRight,
              label: "检查器",
              selected: inspector,
              onSelect: () => setInspector(!inspector),
              pinned: true,
            },
          ]}
          actions={
            <Button size="lg" icon={Plus}>
              新建
            </Button>
          }
        />
        <section className={`flex min-h-0 flex-1 flex-col overflow-clip ${windowFrameCard}`}>
          <ScrollArea label={title?.label} className="min-h-0 flex-1">
            <ul className="p-2 text-ui-sm">
              {Array.from({ length: 30 }, (_, index) => (
                <li key={index} className="flex min-h-9 items-center px-2">
                  <span className="truncate">第 {index + 1} 项</span>
                </li>
              ))}
            </ul>
          </ScrollArea>
          <StatusBar trailing={<StatusBarItem icon={CloudCheck}>已同步</StatusBarItem>}>
            <StatusBarItem>128 项</StatusBarItem>
          </StatusBar>
        </section>
      </div>
      {inspector && (
        <>
          <Splitter
            label="检查器宽度"
            controls={`window-frame-inspector-${platform}`}
            side="end"
            value={right}
            min={240}
            max={320}
            defaultValue={288}
            onValueChange={setRight}
          />
          <div
            id={`window-frame-inspector-${platform}`}
            style={{ width: right }}
            className={`shrink-0 p-4 text-ui-sm text-ui-text-secondary ${windowFrameCard}`}
          >
            检查器，宽 {right}
          </div>
        </>
      )}
    </WindowFrame>
  );
}

/** macOS 的标题栏里不放应用图标 */
function WindowTitle() {
  const mac = usePlatform() === "mac";
  return <TitleBar title="窗口标题" leading={!mac && <BrandLogo type="mark" size={16} />} />;
}

export function WindowFrameDemo() {
  const title = <WindowTitle />;
  return (
    <>
      <WindowFrameApp platform="mac" />
      <WindowFrameApp platform="windows" />
      <div className="flex flex-wrap gap-6">
        {[true, false].map((active) => {
          const focus = active ? "" : "，失去焦点";
          return (
            <div key={focus} className="flex flex-wrap gap-6">
              <WindowFrameEmpty
                platform="mac"
                active={active}
                titleBar={title}
                label={`macOS，独立标题栏${focus}`}
              />
              <WindowFrameEmpty
                platform="windows"
                active={active}
                titleBar={title}
                label={`Windows${focus}`}
              />
              <WindowFrameEmpty
                platform="windows"
                active={active}
                titleBar={title}
                menuBar={<WindowFrameMenus />}
                label={`Windows，菜单栏单独一行${focus}`}
              />
            </div>
          );
        })}
        <WindowFrameEmpty
          platform="mac"
          label="macOS，没有标题栏：圆钮放在侧边栏顶上，最上面 12 能拖动"
          className="h-55 w-110"
        />
        <WindowFrameEmpty
          platform="mac"
          resizable={false}
          titleBar={title}
          label="macOS，大小固定：绿色圆钮是灰的"
        />
        <WindowFrameEmpty
          platform="windows"
          resizable={false}
          titleBar={title}
          label="Windows，大小固定：没有最大化"
        />
      </div>
      <WindowFrameScreen>
        <WindowFrameEmpty
          platform="windows"
          maximized
          titleBar={title}
          label="Windows，最大化"
          className="h-40 w-full"
        />
      </WindowFrameScreen>
      <WindowFrameScreen>
        <WindowFrameEmpty
          platform="mac"
          fullScreen
          titleBar={title}
          label="macOS，全屏：圆钮由系统藏起来"
          className="h-40 w-full"
        />
      </WindowFrameScreen>
    </>
  );
}
