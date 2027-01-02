import { LogOut, Sun, User } from "lucide-react";
import { DropdownMenu, MenuDivider, MenuItem } from "@ui/admin/dropdown-menu";
import { AvatarButton, MenuAccount } from "../../components/account-button";
import { Row } from "../../row";

export const AccountButtonDemo = () => (
  <Row label="点开是账号菜单">
    <DropdownMenu width="lg" trigger={<AvatarButton name="张三" />}>
      <MenuAccount name="张三" email="zhangsan@example.com" />
      <MenuItem icon={User}>个人设置</MenuItem>
      <MenuItem icon={Sun} trailing="浅色">
        外观
      </MenuItem>
      <MenuDivider />
      <MenuItem icon={LogOut}>退出登录</MenuItem>
    </DropdownMenu>
  </Row>
);
