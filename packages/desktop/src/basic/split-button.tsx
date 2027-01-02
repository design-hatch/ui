"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import { ChevronDown } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button, type PlainButtonProps } from "./button.tsx";
import { DropdownMenu, type DropdownMenuProps } from "../window/dropdown-menu.tsx";
import { cx, layer, layerHover, lockedFill, lockedText, mergeClasses } from "../common/lib.ts";

export type SplitButtonProps = Omit<
  PlainButtonProps,
  "variant" | "size" | "trailing" | "children" | "className"
> & {
  /** 一个窗口只放一个 primary */
  variant?: "primary" | "secondary";
  /** 工具栏里和其他 40 高的按钮放在一起时用 lg */
  size?: "md" | "lg";
  /** 最常用的操作 */
  children: string;
  /** 收进箭头里的同类操作：MenuItem、MenuDivider 等，写法同 DropdownMenu */
  menu: ReactNode;
  /** 箭头的名称，读屏念它 */
  menuLabel?: string;
  menuWidth?: DropdownMenuProps["width"];
  /** 只用来排布，例如 ml-auto */
  className?: string;
};

const ARROW = {
  primary: {
    rest: "bg-ui-brand-solid text-ui-brand-on-solid",
    /** 能点的时候才加：悬停、按下、菜单展开着 */
    live: "transition-colors duration-ui-fast hover:bg-ui-brand-solid-hover active:bg-ui-brand-solid-pressed data-popup-open:bg-ui-brand-solid-pressed",
  },
  secondary: {
    rest: "bg-(--ui-soft-bg) text-(color:--ui-soft-text)",
    live: cx(layer, layerHover),
  },
} as const;

const SIZES = {
  md: { box: "rounded-ui-md", main: "pr-3", arrow: "min-h-ui-control-sm w-7 rounded-r-ui-md" },
  lg: { box: "rounded-ui-lg", main: "pr-4", arrow: "min-h-ui-control-md w-9 rounded-r-ui-lg" },
} as const;

/** 键盘焦点只框住那一半，画在里面、离边 2。靠中间的两个角小，outline 画不出来 */
const ring =
  "relative before:absolute before:inset-0.5 focus-visible:outline-none! focus-visible:before:border-2";
const RINGS = {
  primary: "focus-visible:before:border-ui-brand-on-solid",
  secondary: "focus-visible:before:border-ui-border-focus",
} as const;
const CORNERS = {
  md: {
    main: "before:rounded-l-ui-md before:rounded-r-ui-xs",
    arrow: "before:rounded-l-ui-xs before:rounded-r-ui-md",
  },
  lg: {
    main: "before:rounded-l-ui-lg before:rounded-r-ui-xs",
    arrow: "before:rounded-l-ui-xs before:rounded-r-ui-lg",
  },
} as const;

/**
 * 拆分按钮 SplitButton：左边是最常用的操作，右边的箭头展开同类操作。菜单和按钮右对齐。
 * 加载时左边换成转圈，两边都不能点
 */
export function SplitButton({
  variant = "primary",
  size = "md",
  children,
  menu,
  menuLabel = `${children}的更多方式`,
  menuWidth,
  disabled = false,
  loading = false,
  className,
  ...rest
}: SplitButtonProps) {
  const [open, setOpen] = useState(false);
  // 菜单开着时开始加载，跟着收起，不然里面的还能执行
  if (open && (disabled || loading)) setOpen(false);
  return (
    <div
      role="group"
      aria-label={children}
      className={mergeClasses(
        "inline-flex shrink-0 gap-px",
        SIZES[size].box,
        // 影子画在外面这一层，不然右半边的影子会盖在左半边上
        variant === "secondary" &&
          !disabled &&
          "shadow-(--ui-soft-shadow) in-[fieldset:disabled]:shadow-none",
        className,
      )}
    >
      <Button
        {...rest}
        variant={variant}
        size={size}
        disabled={disabled}
        loading={loading}
        className={cx(
          "rounded-r-none shadow-none",
          SIZES[size].main,
          ring,
          RINGS[variant],
          CORNERS[size].main,
        )}
      >
        {children}
      </Button>
      <DropdownMenu
        align="end"
        width={menuWidth}
        open={open}
        onOpenChange={setOpen}
        trigger={
          <BaseButton
            aria-label={menuLabel}
            disabled={disabled || loading}
            // 从菜单里选一项开始加载时，焦点要能回到箭头上
            focusableWhenDisabled={loading}
            className={cx(
              "inline-flex shrink-0 cursor-default items-center justify-center select-none forced-colors:border",
              SIZES[size].arrow,
              ring,
              RINGS[variant],
              CORNERS[size].arrow,
              lockedText,
              lockedFill,
              disabled
                ? "bg-ui-bg-disabled text-ui-text-disabled"
                : cx(ARROW[variant].rest, !loading && ARROW[variant].live),
            )}
          >
            <ChevronDown size={16} />
          </BaseButton>
        }
      >
        {menu}
      </DropdownMenu>
    </div>
  );
}
