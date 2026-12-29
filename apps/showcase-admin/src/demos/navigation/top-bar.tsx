import { Bell, CircleQuestionMark, Menu, Search } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { DropdownMenu, MenuAccount, MenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { SearchField } from "@/components/ui/search-field";
import { AvatarButton, TopActions, TopBar, TopBrand, TopMenu } from "@/components/ui/top-bar";
import { renderLink } from "../../render-link";

const HERE = "/component/top-bar";
const item = (label: string) => ({ key: label, label, href: HERE });
const FEW = ["概览", "内容", "成员", "报表", "设置"].map(item);
const MANY = ["概览", "内容", "成员", "报表", "订单", "营销", "财务", "日志", "设置"].map(item);

export function TopBarDemo() {
  const [search, setSearch] = useState("");
  const end = (
    <TopActions>
      <IconButton icon={CircleQuestionMark} label="帮助" />
      <IconButton icon={Bell} label="通知" dot />
      <DropdownMenu align="end" width="lg" trigger={<AvatarButton name="张三" />}>
        <MenuAccount name="张三" email="zhangsan@example.com" />
        <MenuItem>个人设置</MenuItem>
      </DropdownMenu>
    </TopActions>
  );
  return (
    <>
      <TopBar
        end={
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
      <TopBar end={end}>
        <TopBrand name="组织名称" />
        <TopMenu items={FEW} current="内容" renderLink={renderLink} />
      </TopBar>
      <TopBar end={end}>
        <TopMenu items={MANY} current="财务" renderLink={renderLink} />
      </TopBar>
      <div className="w-98">
        <TopBar
          narrow
          end={
            <>
              <IconButton icon={Search} label="搜索" />
              <Avatar name="张三" tone="surface" labelled />
            </>
          }
        >
          <IconButton icon={Menu} label="打开菜单" />
          <span className="text-ui-lg font-semibold text-ui-text-primary">页面标题</span>
        </TopBar>
      </div>
    </>
  );
}
