"use client";

import { List } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@ui/web/button";
import { Dialog } from "@ui/web/dialog";
import { SideNav, SideNavBranch, SideNavGroup, SideNavItem } from "@ui/web/side-nav";

type DocsLink = {
  label: string;
  href: string;
  /** 正在看的这一页 */
  current?: boolean;
};

export type DocsGroup = {
  title?: string;
  /** 直接跳转的写 href；有下一级的写 items，点了展开 */
  items: readonly (DocsLink | { label: string; items: readonly DocsLink[] })[];
};

export type DocsNavProps = {
  groups: readonly DocsGroup[];
  className?: string;
};

/** 文档的全部目录，固定在正文左边，只在桌面出现 */
export const DocsNav = ({ groups, className }: DocsNavProps) => (
  <SideNav className={className}>
    <Groups groups={groups} />
  </SideNav>
);

/** 和主题里的断点 ui-desktop 一致：到了这个宽度换成固定的目录，弹出来的自动收起 */
const DESKTOP = "(width >= 75rem)";

/** 窄屏上的目录：一个按钮，点开是同样的内容，放在面包屑和标题之间 */
export function DocsNavButton({ groups, className }: DocsNavProps) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const desktop = matchMedia(DESKTOP);
    const close = () => desktop.matches && setOpen(false);
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, [open]);
  return (
    <div className={className}>
      <Button
        variant="secondary"
        size="md"
        icon={<List />}
        onClick={() => setOpen(true)}
        // 按钮高 40，触摸时点按的区域上下各多 2
        className="pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:-inset-y-0.5"
      >
        文档目录
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="文档目录"
        classNames={{ panel: "ui-tablet:max-w-110", content: "pt-3 ui-tablet:pt-4" }}
      >
        {/* 每一行左右各有 12 的留白，往外挪开，字和标题对齐 */}
        <SideNav sticky={false} className="-mx-3">
          {/* 站内跳转不刷新页面，点了链接要自己收起 */}
          <Groups groups={groups} onChoose={() => setOpen(false)} />
        </SideNav>
      </Dialog>
    </div>
  );
}

const Groups = ({ groups, onChoose }: Pick<DocsNavProps, "groups"> & { onChoose?: () => void }) =>
  groups.map(({ title, items }, index) => (
    <SideNavGroup key={title ?? index} title={title}>
      {items.map((item) =>
        "items" in item ? (
          <SideNavBranch key={item.label} label={item.label}>
            {item.items.map(({ label, ...link }) => (
              <SideNavItem key={link.href} {...link} onClick={onChoose}>
                {label}
              </SideNavItem>
            ))}
          </SideNavBranch>
        ) : (
          <SideNavItem key={item.label} href={item.href} current={item.current} onClick={onChoose}>
            {item.label}
          </SideNavItem>
        ),
      )}
    </SideNavGroup>
  ));
