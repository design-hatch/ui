import { Plus } from "lucide-react";
import { IconButton } from "@ui/desktop/icon-button";
import type { SidebarEntry, SidebarSection } from "../../components/app-sidebar";
import { NAVIGATION } from "../../samples/navigation";
import { notYet } from "./not-here";

/** 主窗口的侧边栏，接上“新建项目” */
export const MAIN_GROUPS: readonly SidebarSection[] = NAVIGATION.map((group) =>
  group.key === "projects"
    ? {
        ...group,
        action: <IconButton icon={Plus} label="新建项目" size="sm" onClick={notYet} />,
      }
    : group,
);

/** 第一项换成别的，例如“消息”“邮件” */
export const mainGroupsWith = (first: SidebarEntry): readonly SidebarSection[] =>
  MAIN_GROUPS.map((group, index) =>
    index === 0 ? { ...group, items: [first, ...(group.items?.slice(1) ?? [])] } : group,
  );
