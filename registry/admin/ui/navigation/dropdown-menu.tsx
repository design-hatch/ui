"use client";

import { Menu } from "@base-ui/react/menu";
import { Check, ChevronRight } from "lucide-react";
import type { ReactElement, ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import {
  floatingBox,
  floatingLayer,
  groupLine,
  groupTitle,
  optionRow,
} from "@/components/ui/parts/floating";
import { useKeyText } from "@/components/ui/kbd";
import { cx, type IconComponent } from "@/components/ui/lib";

type Side = "top" | "bottom" | "left" | "right";
const WIDTHS = { sm: "min-w-45", md: "min-w-50", lg: "min-w-60" } as const;

export type DropdownMenuProps = {
  /** 点它展开：Button、IconButton 或别的按钮 */
  trigger: ReactElement;
  side?: Side;
  align?: "start" | "center" | "end";
  /** 最窄多少：sm 180，md 200，账号菜单用 lg（240） */
  width?: keyof typeof WIDTHS;
  /** MenuItem、MenuDivider、MenuSub、MenuAccount、MenuChoices、MenuCheck */
  children: ReactNode;
};

/** 下拉菜单 DropdownMenu：收起次要操作。危险操作放最后，用 MenuDivider 隔开 */
export function DropdownMenu({
  trigger,
  side = "bottom",
  align = "start",
  width = "md",
  children,
}: DropdownMenuProps) {
  return (
    <Menu.Root>
      <Menu.Trigger render={trigger} />
      <Panel side={side} align={align} width={width}>
        {children}
      </Panel>
    </Menu.Root>
  );
}

function Panel({
  side,
  align,
  width,
  children,
}: Required<Pick<DropdownMenuProps, "side" | "align" | "width" | "children">>) {
  return (
    <Menu.Portal>
      <Menu.Positioner
        side={side}
        align={align}
        sideOffset={4}
        collisionPadding={8}
        className={floatingLayer}
      >
        <Menu.Popup
          className={cx(
            floatingBox,
            "flex max-h-(--available-height) flex-col gap-0.5 overflow-y-auto p-1",
            WIDTHS[width],
          )}
        >
          {children}
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  );
}

export type MenuItemProps = {
  icon?: IconComponent;
  /** 只负责写出来，例如 mod+d；按键由页面自己接 */
  shortcut?: string;
  /** 右边补充的字，例如“外观”现在是“浅色” */
  detail?: string;
  /** 红色，只给删除这类操作 */
  danger?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
  /** 换成链接，例如 <Link to="/profile" />。链接会带上这里的样子和文字；链接上写了 aria-current 的，标成当前页 */
  render?: ReactElement;
  children: ReactNode;
};

export function MenuItem({
  icon: Icon,
  shortcut,
  detail,
  danger = false,
  disabled,
  onSelect,
  render,
  children,
}: MenuItemProps) {
  return (
    <Menu.Item
      disabled={disabled}
      onClick={onSelect}
      render={render}
      className={cx(
        optionRow,
        "group/option",
        danger
          ? "not-data-disabled:text-ui-error-text not-data-disabled:data-highlighted:after:bg-ui-error-muted"
          : "not-data-disabled:text-ui-text-primary",
        render && CURRENT,
      )}
    >
      {Icon && <Icon size={16} className={danger ? "shrink-0" : iconColor} />}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {detail && <span className={aside}>{detail}</span>}
      {shortcut && <Shortcut keys={shortcut} />}
    </Menu.Item>
  );
}

/** 和选中的选项一个样子 */
const CURRENT = cx(
  "aria-[current=page]:bg-ui-brand-muted aria-[current=page]:font-medium not-data-disabled:aria-[current=page]:text-ui-brand-text",
  "forced-colors:aria-[current=page]:outline forced-colors:aria-[current=page]:-outline-offset-1 forced-colors:aria-[current=page]:outline-solid",
);

const iconColor =
  "shrink-0 text-ui-text-secondary group-data-disabled/option:text-ui-text-disabled";
const aside = "shrink-0 text-ui-xs text-ui-text-tertiary";

const Shortcut = ({ keys }: { keys: string }) => (
  <span className={cx(aside, "font-ui-number")}>{useKeyText(keys)}</span>
);

/** 组和组之间的线 */
export const MenuDivider = () => <Menu.Separator className={groupLine} />;

export type MenuSubProps = {
  icon?: IconComponent;
  label: string;
  /** 右侧的文字，例如当前的选择 */
  detail?: string;
  children: ReactNode;
};

/** 带下级的一项：鼠标停上去或按 → 展开 */
export function MenuSub({ icon: Icon, label, detail, children }: MenuSubProps) {
  return (
    <Menu.SubmenuRoot>
      <Menu.SubmenuTrigger
        className={cx(
          optionRow,
          "group/option text-ui-text-primary data-popup-open:after:bg-ui-bg-hover",
          "forced-colors:data-popup-open:outline-2 forced-colors:data-popup-open:-outline-offset-2 forced-colors:data-popup-open:outline-solid",
        )}
      >
        {Icon && <Icon size={16} className={iconColor} />}
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {detail && <span className={aside}>{detail}</span>}
        <ChevronRight size={16} className={iconColor} />
      </Menu.SubmenuTrigger>
      <Panel side="right" align="start" width="md">
        {children}
      </Panel>
    </Menu.SubmenuRoot>
  );
}

/** 账号菜单最上面的头像、姓名和邮箱 */
export function MenuAccount({ name, email, src }: { name: string; email: string; src?: string }) {
  return (
    <div className="flex items-center gap-2 p-2">
      <Avatar name={name} src={src} size="lg" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-ui-md font-semibold text-ui-text-primary">{name}</span>
        <span className="truncate text-ui-xs text-ui-text-secondary">{email}</span>
      </span>
    </div>
  );
}

export type MenuChoicesProps<Value extends string> = {
  title?: string;
  options: readonly { value: Value; label: string; icon?: IconComponent }[];
  /** 哪一项都没选中时是 undefined */
  value: Value | undefined;
  onValueChange: (value: Value) => void;
};

/** 几项里选一项，选中的打勾，例如行高、外观 */
export function MenuChoices<Value extends string>({
  title,
  options,
  value,
  onValueChange,
}: MenuChoicesProps<Value>) {
  return (
    <Menu.RadioGroup
      value={value ?? null}
      onValueChange={(next: Value | null) => next !== null && onValueChange(next)}
      className="flex flex-col gap-0.5"
    >
      {title && <Menu.GroupLabel className={groupTitle}>{title}</Menu.GroupLabel>}
      {options.map(({ value: own, label, icon: Icon }) => (
        <Menu.RadioItem
          key={own}
          value={own}
          closeOnClick
          className={cx(
            optionRow,
            "group/option text-ui-text-primary data-checked:bg-ui-brand-muted data-checked:font-medium data-checked:text-ui-brand-text",
          )}
        >
          {Icon && <Icon size={16} className="shrink-0" />}
          <span className="min-w-0 flex-1 truncate">{label}</span>
          <Menu.RadioItemIndicator>
            <Check size={16} />
          </Menu.RadioItemIndicator>
        </Menu.RadioItem>
      ))}
    </Menu.RadioGroup>
  );
}

export type MenuCheckProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  children: ReactNode;
};

/** 能打开和关掉的一项，点了菜单不收起，例如显示哪些列 */
export function MenuCheck({ checked, onCheckedChange, disabled, children }: MenuCheckProps) {
  return (
    <Menu.CheckboxItem
      checked={checked}
      onCheckedChange={(next) => onCheckedChange(next)}
      disabled={disabled}
      className={cx(optionRow, "not-data-disabled:text-ui-text-primary")}
    >
      <span
        aria-hidden
        className={cx(
          "flex size-4 shrink-0 items-center justify-center rounded-ui-sm text-ui-brand-on-solid forced-colors:border",
          checked
            ? disabled
              ? "bg-ui-control-off"
              : "bg-ui-brand-solid"
            : "bg-ui-bg-surface inset-ring inset-ring-ui-border-strong",
        )}
      >
        {checked && <Check size={12} strokeWidth={2.5} />}
      </span>
      <span className="min-w-0 flex-1 truncate">{children}</span>
    </Menu.CheckboxItem>
  );
}
