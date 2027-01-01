import type { ComponentProps } from "react";
import { Avatar } from "@ui/admin/avatar";
import { MenuHeader } from "@ui/admin/dropdown-menu";
import { cx, focusOuter } from "@ui/admin/lib";

type AvatarButtonProps = Omit<ComponentProps<"button">, "className" | "children"> & {
  name: string;
  src?: string;
};

/** 顶部栏右端的头像，当作 DropdownMenu 的 trigger，展开账号菜单 */
export const AvatarButton = ({ name, src, ...rest }: AvatarButtonProps) => (
  <button
    type="button"
    aria-label={`账号，${name}`}
    {...rest}
    className={cx("ml-2 rounded-ui-full", focusOuter)}
  >
    <Avatar name={name} image={src} />
  </button>
);

type MenuAccountProps = { name: string; email: string; src?: string };

/** 账号菜单最上面的头像、姓名和邮箱 */
export const MenuAccount = ({ name, email, src }: MenuAccountProps) => (
  <MenuHeader>
    <Avatar name={name} image={src} size="lg" />
    <span className="flex min-w-0 flex-col">
      <span className="truncate text-ui-md font-ui-semibold text-ui-text-primary">{name}</span>
      <span className="truncate text-ui-xs text-ui-text-secondary">{email}</span>
    </span>
  </MenuHeader>
);
