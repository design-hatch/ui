import { Inbox, Zap } from "lucide-react";
import { useState } from "react";
import { Accordion, AccordionItem } from "@ui/web/accordion";
import { Avatar } from "@ui/web/avatar";
import { Badge } from "@ui/web/badge";
import { Banner } from "@ui/web/banner";
import { Button } from "@ui/web/button";
import { Callout } from "@ui/web/callout";
import { Card, CardTitle } from "@ui/web/card";
import { Checkbox } from "@ui/web/checkbox";
import { Chip } from "@ui/web/chip";
import { ChoiceCard, ChoiceCards } from "@ui/web/choice-card";
import { Dialog, DialogClose, DialogSubmit } from "@ui/web/dialog";
import { Drawer, DrawerGroup, DrawerItem, DrawerMenu } from "@ui/web/drawer";
import { FeatureIcon } from "@ui/web/feature-icon";
import { IconButton } from "@ui/web/icon-button";
import { Link } from "@ui/web/link";
import { ListRow } from "@ui/web/list-row";
import { MegaMenu, MegaMenuGroup, MegaMenuLink } from "@ui/web/mega-menu";
import { SearchField } from "@ui/web/search-field";
import { SegmentedControl } from "@ui/web/segmented-control";
import { SelectField } from "@ui/web/select-field";
import { HeaderNav, HeaderNavItem, SiteHeader } from "@ui/web/site-header";
import { SkeletonBlock, SkeletonGroup } from "@ui/web/skeleton";
import { Switch } from "@ui/web/switch";
import { Tabs } from "@ui/web/tabs";
import { Tag } from "@ui/web/tag";
import { TextArea } from "@ui/web/text-area";
import { TextField } from "@ui/web/text-field";
import teamTable from "../../assets/photos/team-table.jpg";
import { Framed } from "../../row";
import { Case, NOWHERE } from "../matrix";

const OPTIONS = [
  { value: "a", label: "选项一" },
  { value: "b", label: "选项二" },
];
const note = "text-ui-md text-ui-text-secondary";

/** 对话框、抽屉里都放这一批 */
const Content = () => (
  <div className="flex min-w-0 flex-col gap-4">
    <TextField label="文本框" placeholder="提示文字" />
    <SearchField placeholder="搜索框" />
    <SelectField label="下拉选择" options={OPTIONS} />
    <TextArea label="多行文本" placeholder="提示文字" rows={2} />
    <div className="flex flex-wrap gap-2">
      <Chip defaultSelected badge="12">
        选中
      </Chip>
      <Chip>没选</Chip>
    </div>
    <SegmentedControl label="分段控件" options={OPTIONS} defaultValue="a" fill />
    <Checkbox defaultChecked>复选</Checkbox>
    <ListRow
      leading={<Avatar name="头像" badge={<Badge count={3} />} />}
      trailing={<Switch aria-label="开关" defaultChecked />}
    >
      <span className="text-ui-lg font-ui-medium">标题</span>
      <span className={note}>说明文字</span>
    </ListRow>
    <div className="flex flex-wrap items-center gap-3">
      <Button size="md" variant="secondary">
        次要
      </Button>
      <Button size="md" variant="ghost">
        文字
      </Button>
      <IconButton variant="subtle" icon={<Inbox />} label="图标按钮" />
      <Link href={NOWHERE}>链接</Link>
    </div>
    <ChoiceCards label="选项卡片" defaultValue="a">
      <ChoiceCard value="a" title="选中" description="说明文字" />
      <ChoiceCard value="b" title="没选" description="说明文字" />
    </ChoiceCards>
    <Tabs
      label="标签页"
      items={[
        { value: "a", label: "第一页", badge: "12", content: "第一页的内容" },
        { value: "b", label: "第二页", content: "第二页的内容" },
      ]}
    />
    <Callout title="提示块">说明文字</Callout>
    <Accordion>
      <AccordionItem value="a" title="折叠面板">
        里面的内容
      </AccordionItem>
    </Accordion>
    <SkeletonGroup className="flex flex-col gap-2">
      <SkeletonBlock className="h-4 w-60 rounded-ui-full" />
      <SkeletonBlock className="h-4 w-40 rounded-ui-full" />
    </SkeletonGroup>
  </div>
);

const LINKS = [
  { label: "只有名字" },
  { label: "名字和说明", note: "说明文字" },
  { label: "前面放图标", leading: <Inbox size={20} /> },
  { label: "名字只有一行", leading: <FeatureIcon size="sm" icon={<Zap />} /> },
  {
    label: "前面放功能图标",
    note: "说明很长很长很长很长很长很长很长很长",
    leading: <FeatureIcon size="sm" icon={<Zap />} />,
  },
  {
    label: "前面放头像",
    note: "说明文字",
    leading: <Avatar name="头像" badge={<Badge tone="success" />} badgePosition="bottom" />,
  },
  {
    label: "前面放图片",
    note: "说明文字",
    leading: <img src={teamTable} alt="" className="size-10 rounded-ui-lg object-cover" />,
  },
];

/** 大菜单里的一组：前面放的一条一种，名字后面再放标签、徽标 */
const Group = ({ title }: { title?: string }) => (
  <MegaMenuGroup title={title}>
    {LINKS.map(({ label, note: text, leading }, index) => (
      <MegaMenuLink key={label} href={NOWHERE} leading={leading} current={index === 1}>
        <span className="flex flex-wrap items-center gap-2">
          {label}
          {index === 0 && <Tag tone="brand">标签</Tag>}
          {index === 2 && <Badge text="新" />}
        </span>
        {text && <span className="text-ui-md font-ui-regular text-ui-text-secondary">{text}</span>}
      </MegaMenuLink>
    ))}
  </MegaMenuGroup>
);

const Menus = () => (
  <Framed>
    <SiteHeader tone="solid" leading={<span className="text-ui-xl font-ui-bold">大菜单</span>}>
      <HeaderNav>
        <HeaderNavItem
          label="分栏的"
          menu={
            <MegaMenu>
              <Group title="第一组" />
              <Group title="第二组" />
              <Card
                href={NOWHERE}
                className="w-80 shrink-0 rounded-ui-2xl ground-ui-page bg-ui-bg-page shadow-none"
                header={<img src={teamTable} alt="" className="h-32 w-full object-cover" />}
              >
                <CardTitle>卡片</CardTitle>
                <p className={note}>说明文字</p>
              </Card>
            </MegaMenu>
          }
        />
        <HeaderNavItem
          label="单列的"
          menu={
            <MegaMenu variant="list">
              <Group />
            </MegaMenu>
          }
        />
      </HeaderNav>
    </SiteHeader>
    <div className="h-20" />
  </Framed>
);

type Panel = "dialog" | "alert" | "drawer";

/**
 * 同一批内容放进对话框和抽屉：面板告诉里面自己是浮起来的，输入框、次要按钮跟着换。
 * 大菜单里只放链接，停上去打开，窄于 1200 时没有
 */
export function InPanelsMatrix() {
  const [open, setOpen] = useState<Panel>();
  const close = () => setOpen(undefined);
  const show = (panel: Panel) => ({
    open: open === panel,
    onOpenChange: (next: boolean) => setOpen(next ? panel : undefined),
  });
  return (
    <div className="flex flex-col gap-10">
      <Case label="点开看">
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setOpen("dialog")}>
            对话框
          </Button>
          <Button variant="secondary" onClick={() => setOpen("alert")}>
            对话框，按钮很多
          </Button>
          <Button variant="secondary" onClick={() => setOpen("drawer")}>
            抽屉
          </Button>
          <Drawer
            trigger={<Button variant="secondary">抽屉里的菜单</Button>}
            header={<span className="text-ui-xl font-ui-bold">标题</span>}
            footer={
              <>
                <Button>主要</Button>
                <Button variant="secondary">次要</Button>
              </>
            }
          >
            <DrawerMenu defaultExpanded="group">
              <DrawerItem href={NOWHERE} current>
                正在看的
              </DrawerItem>
              <DrawerItem href={NOWHERE}>
                <span className="flex items-center gap-2">
                  名字后面放徽标
                  <Badge count={3} />
                </span>
              </DrawerItem>
              <DrawerGroup
                value="group"
                label={
                  <span className="flex items-center gap-2">
                    能展开的，名字后面放标签
                    <Tag tone="brand">标签</Tag>
                  </span>
                }
              >
                <DrawerItem href={NOWHERE}>第二级</DrawerItem>
                <DrawerItem href={NOWHERE}>名字很长很长很长很长很长很长很长很长很长</DrawerItem>
              </DrawerGroup>
            </DrawerMenu>
          </Drawer>
        </div>
      </Case>
      <Dialog
        {...show("dialog")}
        title="标题"
        message="说明文字"
        onSubmit={close}
        actions={
          <>
            <DialogClose>取消</DialogClose>
            <DialogSubmit>完成</DialogSubmit>
          </>
        }
      >
        <Content />
      </Dialog>
      <Dialog
        {...show("alert")}
        alert
        title="标题很长很长很长很长很长很长很长很长很长很长"
        message="说明也很长很长很长很长很长很长很长很长很长很长很长很长"
        error={<Banner tone="error" title="出错时的说明" />}
        onSubmit={close}
        actions={
          <>
            <DialogClose>取消</DialogClose>
            <DialogClose variant="secondary">名字很长的按钮</DialogClose>
            <DialogSubmit variant="danger">名字也很长的按钮</DialogSubmit>
          </>
        }
      />
      <Drawer
        {...show("drawer")}
        label="抽屉"
        header={<h2 className="text-ui-xl font-ui-bold">标题</h2>}
        footer={<Button onClick={close}>完成</Button>}
        classNames={{ content: "px-4" }}
      >
        <Content />
      </Drawer>
      <Case label="大菜单">
        <Menus />
      </Case>
    </div>
  );
}
