"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import { ChevronDown } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { Button } from "./button.tsx";
import { DropdownMenu, type DropdownMenuProps } from "../navigation/dropdown-menu.tsx";
import { IconButton, type PlainIconButtonProps } from "./icon-button.tsx";
import {
  cx,
  focusInner,
  type IconComponent,
  layer,
  layerHover,
  mergeClasses,
} from "../common/lib.ts";
import { Spinner } from "../feedback/spinner.tsx";
import { useDisabled } from "../parts/disabled.ts";

export type ButtonGroupProps = {
  /** 这一组是做什么的，读屏会念，例如“视图” */
  "aria-label": string;
  /** GroupButton 或 GroupIconButton */
  children: ReactNode;
  /** 只用来排布，例如 ml-auto */
  className?: string;
};

/**
 * 按钮组 ButtonGroup：把同一对象的几个普通操作连在一起，里面放 GroupButton。
 * 编辑器、视图切换这类图标组，里面放 GroupIconButton。
 * 一个主操作加几个相近的操作，用 SplitButton
 */
export function ButtonGroup({ children, className, ...rest }: ButtonGroupProps) {
  return (
    <div
      {...rest}
      role="group"
      className={mergeClasses(
        "relative isolate inline-flex h-ui-control-sm shrink-0 rounded-ui-md bg-ui-bg-surface ground-ui-surface",
        // 描边盖在最上面，选中的底色不会遮住它
        "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:inset-ring after:inset-ring-ui-border-default forced-colors:after:border",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** 段和段之间隔一条 1 像素的线。不用 first、last：菜单打开时，触发它的按钮旁边会多出看不见的元素 */
const part = cx(
  "not-first-of-type:ml-px not-first-of-type:rounded-l-none not-last-of-type:rounded-r-none focus-visible:z-1",
  "not-first-of-type:before:absolute not-first-of-type:before:inset-y-0 not-first-of-type:before:-left-px not-first-of-type:before:w-px not-first-of-type:before:bg-ui-border-default forced-colors:not-first-of-type:before:bg-[CanvasText]",
);

export type GroupButtonProps = Omit<
  ComponentProps<typeof BaseButton>,
  "className" | "style" | "focusableWhenDisabled"
> & {
  icon?: IconComponent;
  /** 进行中：图标换成转圈，不能再点 */
  loading?: boolean;
};

/** 按钮组里带文字的一段 */
export function GroupButton({
  icon: Icon,
  loading = false,
  disabled: own,
  children,
  ...rest
}: GroupButtonProps) {
  const disabled = useDisabled(own);
  const still = disabled || loading;
  return (
    <BaseButton
      {...rest}
      disabled={still}
      focusableWhenDisabled={loading}
      aria-busy={loading || undefined}
      className={cx(
        "inline-flex h-full shrink-0 items-center justify-center gap-1.5 rounded-ui-md px-3 text-ui-md font-ui-medium whitespace-nowrap",
        layer,
        focusInner,
        part,
        disabled ? "text-ui-text-disabled" : "text-ui-text-primary",
        !still && layerHover,
      )}
    >
      {loading && !disabled ? (
        <Spinner size={16} tone="neutral" />
      ) : (
        Icon && <Icon size={16} className={cx("shrink-0", !disabled && "text-ui-text-secondary")} />
      )}
      {children}
    </BaseButton>
  );
}

/** 按钮组里只有图标的一段。能切换的传 selected，选中的是浅品牌底 */
export const GroupIconButton = (
  props: Omit<PlainIconButtonProps, "variant" | "size" | "badge" | "className">,
) => <IconButton {...props} className={part} />;

export type SplitButtonProps = Omit<GroupButtonProps, "children"> & {
  /** 一屏只放一个 primary */
  variant?: "primary" | "outline";
  children: string;
  /** 收进箭头里的相近操作：MenuItem、MenuDivider 等，写法同 DropdownMenu */
  menu: ReactNode;
  /** 箭头的名称 */
  menuLabel?: string;
  /** 菜单和箭头的哪一边对齐 */
  align?: DropdownMenuProps["align"];
  /** 只用来排布，例如 ml-auto */
  className?: string;
};

/** 按钮带下拉 SplitButton：主操作只有一个，相近的操作收进右边的箭头里 */
export function SplitButton({
  variant = "primary",
  children,
  menu,
  menuLabel = `${children}的更多方式`,
  align = "end",
  className,
  ...main
}: SplitButtonProps) {
  const more = {
    icon: ChevronDown,
    label: menuLabel,
    disabled: main.disabled || main.loading,
    // 从菜单里选一项开始加载时，焦点要能回到箭头上
    focusableWhenDisabled: main.loading,
  };
  if (variant === "outline")
    return (
      <ButtonGroup aria-label={children} className={className}>
        <GroupButton {...main}>{children}</GroupButton>
        <DropdownMenu trigger={<GroupIconButton {...more} />} align={align}>
          {menu}
        </DropdownMenu>
      </ButtonGroup>
    );
  return (
    <div
      role="group"
      aria-label={children}
      className={mergeClasses("isolate inline-flex shrink-0 gap-px", className)}
    >
      <Button {...main} className="relative rounded-r-none focus-visible:z-1">
        {children}
      </Button>
      <DropdownMenu
        trigger={
          <IconButton {...more} variant="primary" className="rounded-l-none focus-visible:z-1" />
        }
        align={align}
      >
        {menu}
      </DropdownMenu>
    </div>
  );
}
