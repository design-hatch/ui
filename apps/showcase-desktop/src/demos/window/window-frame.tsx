import { ArrowUpDown, CloudCheck, ListFilter, PanelLeft, PanelRight, Plus } from "lucide-react";
import { type ReactNode, useState } from "react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";
import { MenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { MenuBar } from "@/components/ui/menu-bar";
import type { Platform } from "@/components/ui/platform";
import { ScrollArea } from "@/components/ui/scroll-bar";
import { SearchField } from "@/components/ui/search-field";
import { Sidebar } from "@/components/ui/sidebar";
import { Splitter } from "@/components/ui/splitter";
import { StatusBar, StatusBarItem } from "@/components/ui/status-bar";
import { BackForward, TitleBar } from "@/components/ui/title-bar";
import { Toolbar } from "@/components/ui/toolbar";
import { WindowFrame, type WindowFrameProps } from "@/components/ui/window-frame";
import { NAVIGATION } from "../../samples/navigation";

const windowFrameCard = "rounded-ui-xl bg-ui-bg-surface shadow-ui-sm";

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
  const toggle = (
    <IconButton
      icon={PanelLeft}
      label={sidebar ? "隐藏侧边栏" : "显示侧边栏"}
      dim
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
            icon={<BrandLogo type="mark" size={16} />}
            nav={<BackForward onBack={() => {}} />}
            search={<SearchField on="page" placeholder="搜索" />}
            end={toggle}
          />
        )
      }
      menuBar={<WindowFrameMenus />}
      className={maximized ? "h-140 w-full" : "h-120 w-250 max-w-full"}
    >
      {sidebar && (
        <>
          <Sidebar
            id={`window-frame-sidebar-${platform}`}
            groups={NAVIGATION}
            current={current}
            onSelect={setCurrent}
            width={left}
            nav={merged && toggle}
            search={merged && <SearchField placeholder="搜索" />}
          />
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
          count={128}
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
          action={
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
          <StatusBar end={<StatusBarItem icon={CloudCheck}>已同步</StatusBarItem>}>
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

export function WindowFrameDemo() {
  const title = <TitleBar title="窗口标题" icon={<BrandLogo type="mark" size={16} />} />;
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
