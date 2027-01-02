"use client";

import { Menu } from "@base-ui/react/menu";
import { Check, ChevronRight } from "lucide-react";
import { type MouseEvent, type ReactElement, type ReactNode, useState } from "react";
import { Kbd } from "../basic/kbd.tsx";
import { cx, type IconComponent, mergeClasses } from "../common/lib.ts";
import { AccessText } from "../parts/access-text.tsx";
import { groupLine, groupTitle, menuRow } from "../parts/floating.ts";
import { MenuPanel, type MenuPanelProps, type MenuWidth } from "../parts/menu-panel.tsx";
import { useCloseOnBlur, usePlatform } from "../common/platform.tsx";
import { ariaShortcut, type Shortcut } from "../common/shortcut.ts";

export type DropdownMenuProps = Pick<MenuPanelProps, "side" | "align"> & {
  /** 点它展开：Button、IconButton 或别的按钮 */
  trigger: ReactElement;
  /** 最窄多少：sm 200，md 220，lg 240，xl 260 */
  width?: MenuWidth;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** MenuItem、MenuDivider、MenuSub、MenuGroup、MenuChoices、MenuCheck。也能放只用来看的内容，例如头像和姓名 */
  children: ReactNode;
  classNames?: { panel?: string };
};

/**
 * 下拉菜单 DropdownMenu：从按钮下方展开，和按钮左对齐，靠近窗口边时自己换到另一边。
 * 危险操作放最后，用 MenuDivider 隔开；不能用的置灰但不隐藏，位置才不会变
 */
export function DropdownMenu({
  trigger,
  side = "bottom",
  align = "start",
  width,
  open: controlled,
  onOpenChange,
  children,
  classNames,
}: DropdownMenuProps) {
  const [own, setOwn] = useState(false);
  const open = controlled ?? own;
  const change = (next: boolean) => {
    setOwn(next);
    onOpenChange?.(next);
  };
  useCloseOnBlur(open, () => change(false));
  return (
    <Menu.Root open={open} onOpenChange={(next) => change(next)}>
      <Menu.Trigger render={trigger} />
      <MenuPanel
        side={side}
        align={align}
        sideOffset={4}
        width={width}
        className={classNames?.panel}
      >
        {children}
      </MenuPanel>
    </Menu.Root>
  );
}

export type MenuItemProps = {
  icon?: IconComponent;
  /** 前面放别的，例如头像。只放图标时写 icon */
  leading?: ReactNode;
  /** 只负责写出来，例如 mod+d；按键用 useShortcut 接 */
  shortcut?: Shortcut;
  /** 名称下面再写一行 */
  description?: ReactNode;
  /** 右边补充的字，例如“外观”现在是“浅色”，或者为什么不能用 */
  trailing?: ReactNode;
  /** 红色，只给删除这类操作 */
  danger?: boolean;
  /** 几项里正在用的那一项，底色不一样，读屏念出来，例如几个账号里现在用的。打勾的用 MenuChoices */
  selected?: boolean;
  disabled?: boolean;
  /** 点了，或者按了回车、空格。要看按着哪些键时用 event，例如按着 ⌥ 在新窗口里打开 */
  onSelect?: (event: MouseEvent) => void;
  /** 换成链接，例如 <NavLink href="/profile" />。链接会带上这里的样子和文字 */
  render?: ReactElement;
  children: ReactNode;
  className?: string;
};

/** 菜单里的一项 */
export function MenuItem({
  icon: Icon,
  leading,
  shortcut,
  description,
  trailing,
  danger = false,
  selected,
  disabled,
  onSelect,
  render,
  children,
  className,
}: MenuItemProps) {
  const led = Boolean(Icon || leading);
  return (
    <Menu.Item
      {...(led && lead)}
      {...(selected !== undefined && { role: "menuitemradio", "aria-checked": selected })}
      data-picked={selected || undefined}
      // 前面的头像里也有字，打字跳转只看名称
      label={leading && typeof children === "string" ? children : undefined}
      disabled={disabled}
      onClick={(event) => onSelect?.(event)}
      render={render}
      aria-keyshortcuts={ariaShortcut(shortcut, usePlatform())}
      className={mergeClasses(
        menuRow,
        "group/item",
        !led && noLead,
        danger
          ? "not-data-disabled:text-ui-error-text not-data-disabled:data-highlighted:after:bg-ui-error-muted"
          : "not-data-disabled:text-ui-text-primary",
        selected &&
          cx(
            "bg-ui-brand-muted ground-ui-picked",
            // 高对比度下看不出底色，描一圈细的；停着的那一行已经有粗的
            "forced-colors:not-data-highlighted:outline-1 forced-colors:not-data-highlighted:-outline-offset-1 forced-colors:not-data-highlighted:outline-solid",
          ),
        className,
      )}
    >
      {Icon && <Icon size={16} className={danger ? "shrink-0" : iconColor} />}
      {leading}
      <Name description={description}>{children}</Name>
      {trailing && <Aside>{trailing}</Aside>}
      {shortcut && <Keys shortcut={shortcut} danger={danger} />}
    </Menu.Item>
  );
}

/** 前面有图标或勾的项写上它。同一个菜单里没有图标的项往里缩，文字才对得齐 */
const lead = { "data-lead": "" } as const;
const noLead = "group-has-data-lead/menu:pl-8";
const iconColor = "shrink-0 text-ui-text-secondary group-data-disabled/item:text-ui-text-disabled";

/** 在菜单栏里时，名称最后的访问键按 Alt 以后带下划线 */
function Name({ description, children }: { description?: ReactNode; children: ReactNode }) {
  const name = typeof children === "string" ? <AccessText>{children}</AccessText> : children;
  if (!description) return <span className="min-w-0 flex-1 truncate">{name}</span>;
  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate">{name}</span>
      <span className="truncate text-ui-xs font-ui-regular text-ui-text-secondary group-data-disabled/item:text-ui-text-disabled">
        {description}
      </span>
    </span>
  );
}

/** 禁用的一行如果写了原因，原因不跟着变成禁用色，不然看不清 */
const Aside = ({ children }: { children: ReactNode }) => (
  <span className="max-w-1/2 shrink-0 truncate text-ui-xs text-ui-text-tertiary group-data-highlighted/item:text-ui-text-secondary">
    {children}
  </span>
);

const Keys = ({ shortcut, danger }: { shortcut: Shortcut; danger?: boolean }) => (
  <span className="contents" aria-hidden>
    <Kbd
      shortcut={shortcut}
      type="plain"
      className={cx(
        "pl-2",
        danger
          ? "not-group-data-disabled/item:text-ui-error-text"
          : "group-data-highlighted/item:text-ui-text-secondary",
        "group-data-disabled/item:text-ui-text-disabled",
      )}
    />
  </span>
);

/** 组和组之间的线 */
export const MenuDivider = () => <Menu.Separator className={groupLine} />;

/** 有标题的一组，例如筛选菜单里“状态”下面的几项 MenuCheck */
export const MenuGroup = ({ title, children }: { title: string; children: ReactNode }) => (
  <Menu.Group>
    <Menu.GroupLabel className={groupTitle}>{title}</Menu.GroupLabel>
    {children}
  </Menu.Group>
);

export type MenuSubProps = Pick<
  MenuItemProps,
  "icon" | "leading" | "description" | "trailing" | "disabled" | "className"
> & {
  label: string;
  width?: MenuWidth;
  children: ReactNode;
  classNames?: { panel?: string };
};

/** 带下级的一项：鼠标停上去或按 → 展开 */
export function MenuSub({
  icon: Icon,
  leading,
  label,
  description,
  trailing,
  disabled,
  width,
  children,
  className,
  classNames,
}: MenuSubProps) {
  const led = Boolean(Icon || leading);
  return (
    <Menu.SubmenuRoot disabled={disabled}>
      <Menu.SubmenuTrigger
        {...(led && lead)}
        label={leading ? label : undefined}
        className={mergeClasses(
          menuRow,
          !led && noLead,
          "group/item not-data-disabled:text-ui-text-primary data-popup-open:after:bg-ui-bg-pressed",
          className,
        )}
      >
        {Icon && <Icon size={16} className={iconColor} />}
        {leading}
        <Name description={description}>{label}</Name>
        {trailing && <Aside>{trailing}</Aside>}
        <ChevronRight size={16} className={iconColor} />
      </Menu.SubmenuTrigger>
      {/* 4 是间隔，往上收 4 让第一项和这一行对齐 */}
      <MenuPanel
        side="right"
        align="start"
        sideOffset={4}
        alignOffset={-4}
        width={width ?? "sm"}
        className={classNames?.panel}
      >
        {children}
      </MenuPanel>
    </Menu.SubmenuRoot>
  );
}

const CheckMark = ({ checked }: { checked: boolean }) => (
  <Check
    size={16}
    className={cx(
      "shrink-0 text-ui-brand-text group-data-disabled/item:text-ui-text-disabled",
      !checked && "invisible",
    )}
  />
);

export type MenuChoicesProps<Value extends string> = {
  title?: string;
  options: readonly { value: Value; label: string; shortcut?: Shortcut; disabled?: boolean }[];
  /** 哪一项都没选中时是 undefined */
  value: Value | undefined;
  onValueChange: (value: Value) => void;
};

/** 几项里选一项，选中的打勾，例如排序方式、外观。选完菜单收起 */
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
    >
      {title && <Menu.GroupLabel className={groupTitle}>{title}</Menu.GroupLabel>}
      {options.map(({ value: own, label, shortcut, disabled }) => (
        <Menu.RadioItem
          {...lead}
          key={own}
          value={own}
          disabled={disabled}
          closeOnClick
          className={cx(menuRow, "group/item not-data-disabled:text-ui-text-primary")}
        >
          <CheckMark checked={own === value} />
          <Name>{label}</Name>
          {shortcut && <Keys shortcut={shortcut} />}
        </Menu.RadioItem>
      ))}
    </Menu.RadioGroup>
  );
}

export type MenuCheckProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  shortcut?: Shortcut;
  disabled?: boolean;
  /** 点了菜单不收起：接连勾几项的用，例如显示哪些列 */
  keepOpen?: boolean;
  children: ReactNode;
};

/** 能打开和关掉的一项，打开时打勾，例如“显示侧边栏” */
export function MenuCheck({
  checked,
  onCheckedChange,
  shortcut,
  disabled,
  keepOpen = false,
  children,
}: MenuCheckProps) {
  return (
    <Menu.CheckboxItem
      {...lead}
      checked={checked}
      onCheckedChange={(next) => onCheckedChange(next)}
      disabled={disabled}
      closeOnClick={!keepOpen}
      className={cx(menuRow, "group/item not-data-disabled:text-ui-text-primary")}
    >
      <CheckMark checked={checked} />
      <Name>{children}</Name>
      {shortcut && <Keys shortcut={shortcut} />}
    </Menu.CheckboxItem>
  );
}
