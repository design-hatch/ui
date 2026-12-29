import { Bell, PanelLeft, Settings } from "lucide-react";
import { useState } from "react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { MenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { MenuBar } from "@/components/ui/menu-bar";
import type { Platform } from "@/components/ui/platform";
import { SearchField } from "@/components/ui/search-field";
import { BackForward, TitleBar, type TitleBarProps } from "@/components/ui/title-bar";
import { WindowFrame } from "@/components/ui/window-frame";

const TITLE_BAR_PLATFORMS: [Platform, string][] = [
  ["mac", "macOS"],
  ["windows", "Windows"],
];

/** 只看标题栏，窗口很矮。label 写在里面 */
function TitleBarWindow({
  platform,
  label,
  active = true,
  className = "w-190",
  ...bar
}: TitleBarProps & { platform: Platform; label: string; active?: boolean }) {
  return (
    <WindowFrame
      platform={platform}
      active={active}
      className={`h-26 max-w-full ${className}`}
      titleBar={<TitleBar icon={<BrandLogo type="mark" size={16} />} {...bar} />}
    >
      <p className="flex flex-1 items-center justify-center rounded-ui-xl bg-ui-bg-surface text-ui-xs text-ui-text-secondary shadow-ui-sm">
        {label}
      </p>
    </WindowFrame>
  );
}

function TitleBarTools() {
  return (
    <>
      <IconButton icon={Bell} label="通知" dim />
      <IconButton icon={Settings} label="设置" dim />
    </>
  );
}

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
                end={platform === "mac" && <IconButton icon={PanelLeft} label="显示侧边栏" dim />}
              />
              <TitleBarWindow
                platform={platform}
                active={active}
                label={`${name}，带工具${focus}`}
                title="窗口标题"
                nav={<BackForward onBack={() => {}} />}
                search={<SearchField on="page" placeholder="搜索" shortcut="mod+f" />}
                end={<TitleBarTools />}
              />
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
            end={platform === "mac" && <IconButton icon={PanelLeft} label="显示侧边栏" dim />}
          />
          <TitleBarWindow
            platform={platform}
            className="w-175"
            label={`${name}，宽 700，标题太长`}
            title="第三季度市场部与设计部联合推进的线下活动复盘和下一步安排（最终版）"
            nav={<BackForward />}
            search={<SearchField on="page" placeholder="搜索" />}
            end={<TitleBarTools />}
          />
          <TitleBarWindow
            platform={platform}
            label={`${name}，前进后退能用：${TITLE_BAR_PAGES[page]}`}
            title={TITLE_BAR_PAGES[page]}
            nav={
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
        menu={
          <MenuBar
            menus={[
              { label: "文件(F)", content: <MenuItem>新建窗口(N)</MenuItem> },
              { label: "编辑(E)", content: <MenuItem>撤销(U)</MenuItem> },
              { label: "查看(V)", content: <MenuItem>放大(I)</MenuItem> },
            ]}
          />
        }
        search={<SearchField on="page" placeholder="搜索" />}
      />
    </div>
  );
}
