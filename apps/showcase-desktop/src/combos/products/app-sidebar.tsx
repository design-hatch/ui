import { Bell, LogOut, Plus, Settings, UserRound } from "lucide-react";
import { useState } from "react";
import { Badge } from "@ui/desktop/badge";
import { Button } from "@ui/desktop/button";
import { DropdownMenu, MenuDivider, MenuItem } from "@ui/desktop/dropdown-menu";
import { IconButton } from "@ui/desktop/icon-button";
import type { Platform } from "@ui/desktop/platform";
import { SearchField } from "@ui/desktop/search-field";
import { SidebarAction } from "@ui/desktop/sidebar";
import { BackForward, TitleBar } from "@ui/desktop/title-bar";
import { WindowFrame } from "@ui/desktop/window-frame";
import { AppSidebar, MenuAccount, SidebarAccount } from "../../components/app-sidebar";
import { NAVIGATION } from "../../samples/navigation";

/** 项目那一组的标题右边带“新建” */
const GROUPS = NAVIGATION.map((group) =>
  group.label ? { ...group, action: <IconButton icon={Plus} label="新建项目" size="sm" /> } : group,
);

/** macOS 上圆钮、前进后退、搜索和通知在侧边栏里，Windows 上在标题栏里 */
function SidebarInWindow({ platform, start }: { platform: Platform; start: boolean }) {
  const [current, setCurrent] = useState("inbox");
  const [collapsed, setCollapsed] = useState(start);
  const mac = platform === "mac";
  return (
    <WindowFrame
      platform={platform}
      titleBar={!mac && <TitleBar title="窗口标题" />}
      className="h-130 w-100"
    >
      <AppSidebar
        groups={GROUPS}
        current={current}
        onSelect={setCurrent}
        collapsed={collapsed}
        titleBar={mac && <BackForward onBack={() => {}} />}
        search={mac && <SearchField placeholder="搜索" shortcut="mod+f" />}
        onSearch={() => setCollapsed(false)}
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
            {mac && <SidebarAction icon={Bell} label="通知" badge={<Badge />} />}
            <SidebarAction icon={Settings} label="偏好设置" shortcut="mod+," />
          </>
        }
      />
      <div className="flex min-w-0 flex-1 items-center justify-center rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-4 shadow-ui-sm">
        <Button variant="secondary" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? "展开" : "收成图标栏"}
        </Button>
      </div>
    </WindowFrame>
  );
}

export function AppSidebarDemo() {
  return (
    <div className="flex flex-wrap gap-6">
      {(["mac", "windows"] as const).flatMap((platform) =>
        [false, true].map((collapsed) => (
          <SidebarInWindow key={`${platform}-${collapsed}`} platform={platform} start={collapsed} />
        )),
      )}
    </div>
  );
}
