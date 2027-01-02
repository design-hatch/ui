import { LogOut, Settings, UserPlus } from "lucide-react";
import { type ReactElement, useState } from "react";
import { Avatar } from "@ui/desktop/avatar";
import { DropdownMenu, MenuDivider, MenuItem } from "@ui/desktop/dropdown-menu";

export type Account = {
  id: string;
  name: string;
  email: string;
  src?: string;
  /** 同一个人的几个账号，头像上写什么来区分，例如“工作”取“工”。不写就用姓名 */
  mark?: string;
};

export type AccountMenuProps = {
  /** 侧边栏底部的头像和姓名 */
  trigger: ReactElement;
  accounts: readonly Account[];
  /** 现在用的是哪个，写它的 id */
  current: string;
  defaultOpen?: boolean;
  /** 换到另一个账号，整个窗口的内容跟着换 */
  onSwitch: (id: string) => void;
  /** 按着 ⌥（Windows 是 Alt）点一个账号：在新窗口里打开 */
  onOpenWindow: (id: string) => void;
  onAdd: () => void;
  onManage: () => void;
  onSignOut: () => void;
};

/** 账号菜单：点侧边栏底部的头像展开。登录了几个账号时在这里换 */
export function AccountMenu({
  trigger,
  accounts,
  current,
  defaultOpen = false,
  onSwitch,
  onOpenWindow,
  onAdd,
  onManage,
  onSignOut,
}: AccountMenuProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <DropdownMenu trigger={trigger} side="top" width="xl" open={open} onOpenChange={setOpen}>
      {accounts.map(({ id, name, email, src, mark = name }) => (
        <MenuItem
          key={id}
          leading={<Avatar name={mark} image={src} />}
          description={email}
          selected={id === current}
          onSelect={({ altKey }) => {
            if (altKey) onOpenWindow(id);
            else if (id !== current) onSwitch(id);
          }}
          className="min-h-14 gap-3 px-3 font-ui-medium"
        >
          {name}
        </MenuItem>
      ))}
      <MenuDivider />
      <MenuItem icon={UserPlus} onSelect={onAdd}>
        添加账号
      </MenuItem>
      <MenuItem icon={Settings} onSelect={onManage}>
        管理账号
      </MenuItem>
      <MenuDivider />
      <MenuItem icon={LogOut} onSelect={onSignOut}>
        退出登录
      </MenuItem>
    </DropdownMenu>
  );
}
