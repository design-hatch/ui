"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { DropdownMenu, type DropdownMenuProps } from "@/components/ui/dropdown-menu";
import { cx, focusOuter, layer, layerHover } from "@/components/ui/lib";

export type SplitButtonProps = Omit<
  ButtonProps,
  "variant" | "size" | "trailingIcon" | "children" | "className"
> & {
  /** 一个窗口只放一个 primary */
  variant?: "primary" | "secondary";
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
  secondary: { rest: "bg-ui-brand-muted text-ui-brand-text", live: cx(layer, layerHover) },
} as const;

/** 放进 `<fieldset disabled>` 时两段一起变灰 */
const FIELDSET =
  "in-[fieldset:disabled]:pointer-events-none in-[fieldset:disabled]:bg-ui-bg-disabled in-[fieldset:disabled]:text-ui-text-disabled";

/** 拆分按钮 SplitButton：左边是最常用的操作，右边的箭头展开同类操作。菜单和按钮右对齐 */
export function SplitButton({
  variant = "primary",
  children,
  menu,
  menuLabel = `${children}的更多方式`,
  menuWidth,
  disabled = false,
  loading = false,
  className,
  ...rest
}: SplitButtonProps) {
  return (
    <div
      role="group"
      aria-label={children}
      className={cx("inline-flex shrink-0 gap-px", className)}
    >
      <Button
        {...rest}
        variant={variant}
        disabled={disabled}
        loading={loading}
        // 描边不被旁边那一段盖住
        className={cx("relative rounded-r-none pr-3 focus-visible:z-1", FIELDSET)}
      >
        {children}
      </Button>
      <DropdownMenu
        align="end"
        width={menuWidth}
        trigger={
          <BaseButton
            aria-label={menuLabel}
            disabled={disabled || loading}
            // 从菜单里选一项开始加载时，焦点要能回到箭头上
            focusableWhenDisabled={loading}
            className={cx(
              "relative inline-flex min-h-8 w-7 shrink-0 cursor-default items-center justify-center rounded-r-ui-md select-none focus-visible:z-1 forced-colors:border",
              focusOuter,
              FIELDSET,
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
