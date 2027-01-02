import { Bell, PanelLeft, Settings } from "lucide-react";
import { useState } from "react";
import { MenuItem, MenuSub } from "@ui/desktop/dropdown-menu";
import { IconButton } from "@ui/desktop/icon-button";
import { MenuBar } from "@ui/desktop/menu-bar";
import type { Platform } from "@ui/desktop/platform";
import { SearchField } from "@ui/desktop/search-field";
import { BackForward, TitleBar, type TitleBarProps } from "@ui/desktop/title-bar";
import { WindowFrame } from "@ui/desktop/window-frame";
import { BrandLogo } from "../../components/brand-logo";

const TITLE_BAR_PLATFORMS: [Platform, string][] = [
  ["mac", "macOS"],
  ["windows", "Windows"],
];

/** 搜索框在标题栏里多宽。窗口窄了，Windows 上再收一点 */
const TITLE_BAR_SEARCH = { mac: "w-70", windows: "w-60 @max-[750px]/window:w-50" } as const;

/** 只看标题栏，窗口很矮。label 写在里面 */
function TitleBarWindow({
  platform,
  label,
  active = true,
  className = "w-190",
  leading,
  ...bar
}: TitleBarProps & { platform: Platform; label: string; active?: boolean }) {
  return (
    <WindowFrame
      platform={platform}
      active={active}
      className={`h-26 max-w-full ${className}`}
      titleBar={
        <TitleBar
          leading={
            platform === "windows" ? (
              <>
                <BrandLogo type="mark" size={16} />
                {leading}
              </>
            ) : (
              leading
            )
          }
          {...bar}
        />
      }
    >
      <p className="flex flex-1 items-center justify-center rounded-ui-xl bg-ui-bg-surface ground-ui-surface text-ui-xs text-ui-text-secondary shadow-ui-sm">
        {label}
      </p>
    </WindowFrame>
  );
}

function TitleBarTools() {
  return (
    <>
      <IconButton icon={Bell} label="通知" />
      <IconButton icon={Settings} label="设置" />
    </>
  );
}

const TITLE_BAR_MENUS = [
  {
    label: "文件(F)",
    content: (
      <>
        <MenuItem shortcut="mod+n">新建文档(N)</MenuItem>
        <MenuSub label="打开最近(R)">
          <MenuItem>项目计划(1)</MenuItem>
          <MenuItem>预算表(2)</MenuItem>
        </MenuSub>
      </>
    ),
  },
  { label: "编辑(E)", content: <MenuItem shortcut="mod+z">撤销(U)</MenuItem> },
  { label: "查看(V)", content: <MenuItem shortcut="mod+=">放大(I)</MenuItem> },
  { label: "帮助(H)", content: <MenuItem>使用说明(H)</MenuItem> },
];

/** 一样的内容，窗口一个比一个窄 */
const TITLE_BAR_STEPS = [
  { label: "Windows，标题先截短，搜索框再收窄", className: "w-183" },
  { label: "Windows，先收搜索框", className: "w-160" },
  { label: "Windows，再收菜单", className: "w-120" },
  { label: "Windows，都收了还不够，从左边裁", className: "w-80" },
];

const TITLE_BAR_PAGES = ["收件箱", "今天", "项目计划"];

export function TitleBarDemo() {
  const [page, setPage] = useState(1);
  return (
    <div className="flex flex-wrap gap-6">
      {TITLE_BAR_PLATFORMS.map(([platform, name]) =>
        [true, false].map((active) => {
          const focus = active ? "" : "，失去焦点";
          return (
            <div key={`${name}${focus}`} className="flex max-w-full flex-col gap-6">
              <TitleBarWindow
                platform={platform}
                active={active}
                label={`${name}，标题${focus}`}
                title="窗口标题"
                trailing={platform === "mac" && <IconButton icon={PanelLeft} label="显示侧边栏" />}
              />
              <TitleBarWindow
                platform={platform}
                active={active}
                label={`${name}，带工具${focus}`}
                title="窗口标题"
                leading={<BackForward onBack={() => {}} />}
                trailing={<TitleBarTools />}
              >
                <SearchField
                  placeholder="搜索"
                  shortcut="mod+f"
                  className={TITLE_BAR_SEARCH[platform]}
                />
              </TitleBarWindow>
            </div>
          );
        }),
      )}
      {TITLE_BAR_PLATFORMS.map(([platform, name]) => (
        <div key={name} className="flex max-w-full flex-col gap-6">
          <TitleBarWindow
            platform={platform}
            className="w-105"
            label={`${name}，标题太长`}
            title="第三季度市场部与设计部联合推进的线下活动复盘和下一步安排（最终版）"
            trailing={platform === "mac" && <IconButton icon={PanelLeft} label="显示侧边栏" />}
          />
          <TitleBarWindow
            platform={platform}
            className="w-175"
            label={`${name}，宽 700，标题太长`}
            title="第三季度市场部与设计部联合推进的线下活动复盘和下一步安排（最终版）"
            leading={<BackForward />}
            trailing={<TitleBarTools />}
          >
            <SearchField placeholder="搜索" className={TITLE_BAR_SEARCH[platform]} />
          </TitleBarWindow>
          <TitleBarWindow
            platform={platform}
            label={`${name}，前进后退能用：${TITLE_BAR_PAGES[page]}`}
            title={TITLE_BAR_PAGES[page]}
            size="lg"
            leading={
              <BackForward
                onBack={page > 0 ? () => setPage(page - 1) : undefined}
                onForward={page < TITLE_BAR_PAGES.length - 1 ? () => setPage(page + 1) : undefined}
              />
            }
          />
        </div>
      ))}
      <TitleBarWindow
        platform="windows"
        label="Windows，菜单栏在标题栏里"
        leading={
          <MenuBar
            menus={[
              { label: "文件(F)", content: <MenuItem>新建窗口(N)</MenuItem> },
              { label: "编辑(E)", content: <MenuItem>撤销(U)</MenuItem> },
              { label: "查看(V)", content: <MenuItem>放大(I)</MenuItem> },
            ]}
          />
        }
      >
        <SearchField placeholder="搜索" className={TITLE_BAR_SEARCH.windows} />
      </TitleBarWindow>
      {TITLE_BAR_STEPS.map((step) => (
        <TitleBarWindow
          key={step.label}
          {...step}
          platform="windows"
          title="窗口标题"
          leading={<MenuBar menus={TITLE_BAR_MENUS} />}
          trailing={<TitleBarTools />}
        >
          <SearchField placeholder="搜索" shortcut="mod+f" className="w-60" />
        </TitleBarWindow>
      ))}
    </div>
  );
}
