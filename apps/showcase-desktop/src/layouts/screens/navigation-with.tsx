import { Plus } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import type { SidebarGroup, SidebarItem } from "@/components/ui/sidebar";
import { NAVIGATION } from "../../samples/navigation";
import { notYet } from "./in-window";

/** 主窗口的侧边栏，第一项换成别的，例如“消息”“邮件” */
export const navigationWith = (first: SidebarItem): readonly SidebarGroup[] =>
  NAVIGATION.map((group, index) =>
    index === 0
      ? { ...group, items: [first, ...(group.items?.slice(1) ?? [])] }
      : {
          ...group,
          action: <IconButton icon={Plus} label="新建项目" size="sm" onClick={notYet} />,
        },
  );
