import { Bell, CircleQuestionMark, Menu, Search } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@ui/admin/avatar";
import { Breadcrumb } from "@ui/admin/breadcrumb";
import { DropdownMenu, MenuItem } from "@ui/admin/dropdown-menu";
import { Badge } from "@ui/admin/badge";
import { IconButton } from "@ui/admin/icon-button";
import { SearchField } from "@ui/admin/search-field";
import { TopActions, TopBar, TopMenu } from "@ui/admin/top-bar";
import { TopBrand } from "../../components/brand-logo";
import { AvatarButton, MenuAccount } from "../../components/account-button";

const HERE = "/component/top-bar";
const item = (label: string) => ({ key: label, label, href: HERE });
const FEW = ["概览", "内容", "成员", "报表", "设置"].map(item);
const MANY = ["概览", "内容", "成员", "报表", "订单", "营销", "财务", "日志", "设置"].map(item);

export function TopBarDemo() {
  const [search, setSearch] = useState("");
  const end = (
    <TopActions>
      <IconButton icon={CircleQuestionMark} label="帮助" />
      <IconButton icon={Bell} label="通知" badge={<Badge />} />
      <DropdownMenu align="end" width="lg" trigger={<AvatarButton name="张三" />}>
        <MenuAccount name="张三" email="zhangsan@example.com" />
        <MenuItem>个人设置</MenuItem>
      </DropdownMenu>
    </TopActions>
  );
  return (
    <>
      <TopBar
        trailing={
          <>
            <SearchField
              placeholder="搜索或跳转"
              value={search}
              onValueChange={setSearch}
              className="w-60"
            />
            {end}
          </>
        }
      >
        <Breadcrumb items={[{ label: "内容" }, { label: "全部内容" }]} />
      </TopBar>
      <TopBar leading={<TopBrand name="组织名称" />} trailing={end}>
        <TopMenu items={FEW} current="内容" />
      </TopBar>
      <TopBar trailing={end}>
        <TopMenu items={MANY} current="财务" />
      </TopBar>
      <div className="w-98">
        <TopBar
          leading={<IconButton icon={Menu} label="打开菜单" />}
          title="页面标题"
          trailing={
            <>
              <IconButton icon={Search} label="搜索" />
              <Avatar name="张三" labelled />
            </>
          }
          // 手机上自己就是这样，这里窗口宽，照着手机写
          className="h-14 gap-2 px-4"
          classNames={{ content: "gap-2" }}
        />
      </div>
    </>
  );
}
