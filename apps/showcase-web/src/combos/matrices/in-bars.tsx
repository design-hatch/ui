import { Inbox, Megaphone, Menu, Search, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { AnnouncementBar } from "@ui/web/announcement-bar";
import { Avatar } from "@ui/web/avatar";
import { Badge } from "@ui/web/badge";
import { Button } from "@ui/web/button";
import { IconButton } from "@ui/web/icon-button";
import { Link } from "@ui/web/link";
import { MegaMenu, MegaMenuGroup, MegaMenuLink } from "@ui/web/mega-menu";
import { HeaderNav, HeaderNavItem, SiteHeader, type SiteHeaderProps } from "@ui/web/site-header";
import { Spinner } from "@ui/web/spinner";
import { StatusIcon } from "@ui/web/status-icon";
import { Tag } from "@ui/web/tag";
import teamTable from "../../assets/photos/team-table.jpg";
import { Framed } from "../../row";
import { Case, NOWHERE } from "../matrix";

const nothing = () => {};

const logo = (
  <span className="flex shrink-0 items-center gap-2 text-ui-xl font-ui-bold">
    <span className="size-8 rounded-ui-md bg-(--ui-logo-bg)" />
    标志
  </span>
);

const menu = (
  <MegaMenu variant="list">
    <MegaMenuGroup>
      <MegaMenuLink href={NOWHERE}>第一条</MegaMenuLink>
      <MegaMenuLink href={NOWHERE}>第二条</MegaMenuLink>
    </MegaMenuGroup>
  </MegaMenu>
);

/** 窄于 1200 时入口收起来，由右边的菜单按钮打开 */
const nav = (
  <HeaderNav>
    <HeaderNavItem label="当前页" href={NOWHERE} current />
    <HeaderNavItem label="直接跳转" href={NOWHERE} />
    <HeaderNavItem label="有菜单" menu={menu} />
  </HeaderNav>
);

const open = (
  <IconButton icon={<Menu />} label="打开菜单" tooltip={false} className="ui-desktop:hidden" />
);

/** 右边放的，一行一种 */
const HEADERS: { name: string; leading?: ReactNode; nav?: ReactNode; trailing?: ReactNode }[] = [
  { name: "两种按钮", leading: logo, nav, trailing: <HeaderButtons /> },
  {
    name: "图标按钮，带徽标的，和头像",
    leading: logo,
    nav,
    trailing: (
      <>
        <IconButton
          icon={<Search />}
          label="搜索"
          tooltip="bottom"
          className="max-ui-tablet:hidden"
        />
        <IconButton
          icon={<Inbox />}
          label="3 条没看"
          tooltip="bottom"
          badge={<Badge count={3} />}
        />
        <IconButton
          variant="subtle"
          icon={<Inbox />}
          label="120 条没看"
          tooltip="bottom"
          badge={<Badge count={120} />}
        />
        <Avatar name="头像" badge={<Badge tone="success" />} badgePosition="bottom" />
        {open}
      </>
    ),
  },
  {
    name: "链接、标签、次要按钮",
    leading: (
      <>
        {logo}
        <Tag>标签</Tag>
      </>
    ),
    nav,
    trailing: (
      <>
        <Link href={NOWHERE} variant="muted" className="max-ui-tablet:hidden">
          次要的链接
        </Link>
        <Button size="md" variant="secondary">
          次要
        </Button>
        {open}
      </>
    ),
  },
  {
    name: "白底和主要的图标按钮、禁用、转圈",
    leading: logo,
    trailing: (
      <>
        <Spinner />
        <IconButton variant="elevated" icon={<Inbox />} label="白底" tooltip="bottom" />
        <IconButton variant="primary" icon={<Inbox />} label="主要" tooltip="bottom" />
        <IconButton icon={<Inbox />} label="禁用" tooltip="bottom" disabled />
      </>
    ),
  },
  {
    name: "只有左边，名字很长",
    leading: <span className="text-ui-xl font-ui-bold">名字很长很长很长很长很长很长很长很长</span>,
    trailing: open,
  },
];

function HeaderButtons() {
  return (
    <>
      <Button size="md" variant="ghost" className="max-ui-tablet:hidden">
        文字
      </Button>
      <Button size="md">主要</Button>
      {open}
    </>
  );
}

const TONES: { tone: SiteHeaderProps["tone"]; name: string }[] = [
  { tone: "page", name: "顶部导航 page，在页面最上边是透明的" },
  { tone: "solid", name: "顶部导航 solid" },
  { tone: "media", name: "顶部导航 media，盖在照片上" },
];

const arrow = (
  <Link href={NOWHERE} variant="arrow">
    链接
  </Link>
);

/** 公告条里放的，一条一种 */
const NOTICES: { name: string; text: ReactNode; actions?: ReactNode; onClose?: () => void }[] = [
  { name: "一句话", text: "只有一句话" },
  { name: "链接和关闭", text: "右边有链接，能关掉", actions: arrow, onClose: nothing },
  {
    name: "前面放图标，后面放按钮",
    text: (
      <span className="inline-flex items-center gap-2">
        <Megaphone size={20} className="shrink-0" />
        前面放图标，后面放按钮
      </span>
    ),
    actions: (
      <Button size="md" variant="secondary">
        按钮
      </Button>
    ),
    onClose: nothing,
  },
  {
    name: "标签、徽标和状态图标",
    text: (
      <span className="inline-flex flex-wrap items-center justify-center gap-2">
        <Tag>标签</Tag>
        <Badge text="新" />
        <StatusIcon tone="warning" />
        标签、徽标和状态图标
      </span>
    ),
    actions: arrow,
  },
  {
    name: "头像和图标按钮",
    text: (
      <span className="inline-flex items-center gap-2">
        <Avatar name="头像" size="sm" badge={<Badge tone="success" />} badgePosition="bottom" />
        头像和图标按钮
      </span>
    ),
    actions: <IconButton size="sm" icon={<UserRound />} label="图标按钮" />,
    onClose: nothing,
  },
  {
    name: "两样操作",
    text: "两样操作",
    actions: (
      <>
        <Button size="md">主要</Button>
        {arrow}
      </>
    ),
    onClose: nothing,
  },
  {
    name: "字很长",
    text: "字很长的时候换行，右边的链接和关闭不会被挤掉，再长一点再长一点再长一点再长一点再长一点再长一点再长一点再长一点再长一点",
    actions: arrow,
    onClose: nothing,
  },
];

/** 顶部导航三种底各放五种内容，公告条两种底各放几种内容。里面的都不传颜色 */
export function InBarsMatrix() {
  return (
    <div className="flex flex-col gap-10">
      {TONES.map(({ tone, name }) => (
        <Case key={name} label={name} className="gap-4">
          {HEADERS.map((header) => (
            <Framed key={header.name}>
              <SiteHeader tone={tone} leading={header.leading} trailing={header.trailing}>
                {header.nav}
              </SiteHeader>
              <div className={tone === "media" ? "relative h-32 bg-ui-bg-media" : "h-8"}>
                {tone === "media" && (
                  <img src={teamTable} alt="" className="size-full object-cover opacity-40" />
                )}
              </div>
            </Framed>
          ))}
        </Case>
      ))}
      {(["solid", "subtle"] as const).map((tone) => (
        <Case key={tone} label={`公告条 ${tone}`} className="gap-4">
          {NOTICES.map(({ name, text, ...rest }) => (
            <AnnouncementBar key={name} tone={tone} {...rest}>
              {text}
            </AnnouncementBar>
          ))}
        </Case>
      ))}
    </div>
  );
}
