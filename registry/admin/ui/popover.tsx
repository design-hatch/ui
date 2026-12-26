"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import { Mail, Phone } from "lucide-react";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { floatingBox, floatingLayer } from "@/components/ui/floating";
import { cx } from "@/components/ui/lib";

export type PopoverPlacement = {
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
};

/** 气泡卡片和气泡确认共用的一块：位置、底色、动效 */
export function PopoverPanel({
  side = "bottom",
  align = "center",
  className,
  ...rest
}: PopoverPlacement &
  Omit<ComponentProps<typeof BasePopover.Popup>, "className"> & { className: string }) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner
        side={side}
        align={align}
        sideOffset={4}
        collisionPadding={8}
        className={floatingLayer}
      >
        <BasePopover.Popup
          {...rest}
          className={cx(
            floatingBox,
            "flex max-h-(--available-height) max-w-(--available-width) flex-col overflow-y-auto p-4",
            className,
          )}
        />
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

export type PopoverProps = PopoverPlacement & {
  /** 点它打开：Button、IconButton 或别的按钮 */
  trigger: ReactElement;
  /** 鼠标停上去也打开。只用来看的内容才开，里面要填、要选的用点击 */
  openOnHover?: boolean;
  /** 不写标题时，里面要有别的标题，例如 PersonInfo 的姓名 */
  title?: string;
  /** 里面没有标题时，给读屏念的名称 */
  "aria-label"?: string;
  /** 宽度跟着内容走，不固定成 280。放高级筛选、日期面板这些自己定宽度的内容时用 */
  fit?: boolean;
  /** 要由外面决定开关时才传，例如点了里面的按钮就关 */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
};

/** 气泡卡片 Popover：看更多内容，可以放按钮。只有一行字的说明用文字提示 */
export function Popover({
  trigger,
  openOnHover = false,
  title,
  fit = false,
  open,
  onOpenChange,
  side,
  align,
  children,
  "aria-label": label,
}: PopoverProps) {
  return (
    <BasePopover.Root open={open} onOpenChange={(next) => onOpenChange?.(next)}>
      <BasePopover.Trigger
        render={trigger}
        openOnHover={openOnHover}
        // 从按钮移到气泡上要经过一小段空隙
        closeDelay={100}
      />
      <PopoverPanel
        side={side}
        align={align}
        aria-label={label}
        className={cx("gap-2", !fit && "w-70")}
      >
        {title !== undefined && <PopoverTitle>{title}</PopoverTitle>}
        {children}
      </PopoverPanel>
    </BasePopover.Root>
  );
}

/** 气泡里的标题，读屏拿它当气泡的名称 */
export const PopoverTitle = ({ children }: { children: ReactNode }) => (
  <BasePopover.Title className="text-ui-md font-semibold text-ui-text-primary">
    {children}
  </BasePopover.Title>
);

export type PersonInfoProps = {
  name: string;
  src?: string;
  /** 例如“产品部 · 设计组” */
  department?: string;
  email?: string;
  phone?: string;
  /** 一到两个 sm 按钮，平分一行，例如“发消息”“查看资料” */
  actions?: ReactNode;
};

/** 人员名片，放进 Popover */
export function PersonInfo({ name, src, department, email, phone, actions }: PersonInfoProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Avatar name={name} src={src} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col">
          <PopoverTitle>{name}</PopoverTitle>
          {department && <p className="text-ui-sm text-ui-text-secondary">{department}</p>}
        </div>
      </div>
      {(email || phone) && (
        <ul className="flex flex-col gap-2">
          {[
            { key: "邮箱", icon: Mail, value: email },
            { key: "电话", icon: Phone, value: phone },
          ].map(
            ({ key, icon: Icon, value }) =>
              value && (
                <li key={key} className="flex items-center gap-2 text-ui-sm text-ui-text-primary">
                  <Icon size={14} className="shrink-0 text-ui-text-secondary" />
                  <span className="sr-only">{key}</span>
                  <span className="min-w-0 break-words">{value}</span>
                </li>
              ),
          )}
        </ul>
      )}
      {actions && <div className="flex gap-2 *:min-w-0 *:flex-1">{actions}</div>}
    </div>
  );
}
