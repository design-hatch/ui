import { Plus } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import type { SidebarGroup, SidebarItem } from "@/components/ui/sidebar";
import { NAVIGATION } from "../../samples/navigation";
import { notYet } from "./not-here";

/** 主窗口的侧边栏，接上“新建项目” */
export const MAIN_GROUPS: readonly SidebarGroup[] = NAVIGATION.map((group) =>
  group.key === "projects"
    ? {
        ...group,
        action: <IconButton icon={Plus} label="新建项目" size="sm" onClick={notYet} />,
      }
    : group,
);

/** 第一项换成别的，例如“消息”“邮件” */
export const mainGroupsWith = (first: SidebarItem): readonly SidebarGroup[] =>
  MAIN_GROUPS.map((group, index) =>
    index === 0 ? { ...group, items: [first, ...(group.items?.slice(1) ?? [])] } : group,
  );
