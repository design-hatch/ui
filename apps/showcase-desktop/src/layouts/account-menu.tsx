import { LogOut, Settings, UserPlus } from "lucide-react";
import { type ReactElement, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { DropdownMenu, MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import { cx } from "@/components/ui/lib";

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
      {accounts.map(({ id, name, email, src, mark = name }) => {
        const selected = id === current;
        return (
          <MenuItem
            key={id}
            render={
              <div
                role="menuitemradio"
                aria-checked={selected}
                data-picked={selected || undefined}
                onClick={({ altKey }) => {
                  if (altKey) onOpenWindow(id);
                  else if (!selected) onSwitch(id);
                }}
                className={cx("min-h-14 px-3 pl-3!", selected && "bg-ui-brand-muted")}
              />
            }
          >
            <span className="flex items-center gap-3">
              <Avatar name={mark} src={src} />
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-medium">{name}</span>
                <span className="truncate text-ui-xs text-ui-text-secondary">{email}</span>
              </span>
            </span>
          </MenuItem>
        );
      })}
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
