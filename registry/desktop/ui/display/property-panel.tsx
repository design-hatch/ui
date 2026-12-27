"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronDown, MousePointerClick } from "lucide-react";
import { Children, type MouseEvent, type ReactNode, useLayoutEffect, useRef } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { cx, layer } from "@/components/ui/lib";
import { expandMotion } from "@/components/ui/parts/transitions";
import { ScrollArea } from "@/components/ui/scroll-bar";
import { Switch } from "@/components/ui/switch";

export type PropertyPanelProps = {
  /** 240 到 320，超出的收到两头 */
  width?: number;
  /** 读屏念的名称 */
  "aria-label"?: string;
  /** 几个 PropertyGroup；什么都没选中时放 PropertyEmpty */
  children: ReactNode;
  /** 只用来排布，例如 h-full */
  className?: string;
};

/**
 * 属性面板 PropertyPanel：显示并修改选中的对象，是窗口右侧单独的一张白卡，放不下时在里面滚。
 * 选中几个又不一样时：输入框、选择框、颜色框空着，占位文字写“多个值”；分段按钮的 value 传 null；
 * 开关用 PropertySwitch。改了就全部改成新的
 */
export function PropertyPanel({
  width = 288,
  "aria-label": label = "属性",
  children,
  className,
}: PropertyPanelProps) {
  return (
    <section
      aria-label={label}
      style={{ width: Math.min(320, Math.max(240, width)) }}
      className={cx(
        "flex max-h-full shrink-0 flex-col overflow-hidden rounded-ui-xl bg-ui-bg-surface shadow-ui-sm forced-colors:border",
        className,
      )}
    >
      <ScrollArea focusable={false} className="min-h-0">
        <div className="divide-y divide-ui-border-subtle">{children}</div>
      </ScrollArea>
    </section>
  );
}

export type PropertyGroupProps = {
  /** 例如“外观”，选中几个时最上面一组写“已选 3 个对象” */
  title: string;
  defaultOpen?: boolean;
  /** 要记住收起了哪几组时才传 */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 几个 PropertyRow */
  children: ReactNode;
};

/** 一组属性，点标题收起和展开 */
export function PropertyGroup({
  title,
  defaultOpen = true,
  open,
  onOpenChange,
  children,
}: PropertyGroupProps) {
  return (
    <Collapsible.Root
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={(next) => onOpenChange?.(next)}
      className="py-2"
    >
      <h3 className="px-4">
        <Collapsible.Trigger className="group/title flex min-h-8 w-full cursor-default items-center gap-1 text-left text-ui-sm font-semibold text-ui-text-primary select-none focus-visible:outline-none">
          <span className="min-w-0 flex-1 wrap-anywhere">{title}</span>
          {/* 样子和 24 的图标按钮一样，整行都能点 */}
          <span
            className={cx(
              layer,
              "flex size-6 shrink-0 items-center justify-center rounded-ui-md text-ui-text-secondary",
              "group-hover/title:after:bg-ui-bg-hover group-active/title:after:bg-ui-bg-pressed",
              "group-focus-visible/title:outline-2 group-focus-visible/title:outline-offset-2 group-focus-visible/title:outline-ui-border-focus",
            )}
          >
            <ChevronDown
              size={16}
              className="transition-[rotate] duration-ui-fast group-not-data-panel-open/title:-rotate-90 motion-reduce:transition-none"
            />
          </span>
        </Collapsible.Trigger>
      </h3>
      {/* 收起时留在页面里，不然不受控的输入框会丢掉写好的字 */}
      <Collapsible.Panel keepMounted className={expandMotion}>
        <div className="flex flex-col gap-2 px-4 py-2">{children}</div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

export type PropertyRowProps = {
  /** 标题宽 56，写四个字以内 */
  label: string;
  /** 控件靠右、不拉宽，开关用 */
  end?: boolean;
  /**
   * 一个控件，或者并排的两个数字框。输入框、选择框、颜色框写 label 和 labelHidden，读屏念得到名称，
   * 又不会多显示一遍
   */
  children: ReactNode;
};

const CONTROL = "input:not([type=hidden], [aria-hidden=true]), textarea, button, [tabindex='0']";

/** 点标题等于点右边的控件：焦点移过去，不替人改开关 */
function focusControl(event: MouseEvent<HTMLElement>) {
  const controls = [
    ...(event.currentTarget.nextElementSibling?.querySelectorAll<HTMLElement>(CONTROL) ?? []),
  ];
  // 一组里只有一个能用 Tab 停上去，例如分段按钮里选中的那段
  const control = controls.find(({ tabIndex }) => tabIndex >= 0) ?? controls[0];
  if (!control) return;
  event.preventDefault();
  control.focus();
}

/** 一行属性：标题在左，控件在右 */
export function PropertyRow({ label, end = false, children }: PropertyRowProps) {
  const several = Children.count(children) > 1;
  return (
    <div className="flex items-start gap-2">
      <span
        // 控件自己有名称，这里只给看的人。并排两个时，它是这一组的名称
        aria-hidden
        onMouseDown={focusControl}
        className="flex min-h-8 w-14 shrink-0 cursor-default items-center text-ui-xs wrap-anywhere text-ui-text-secondary select-none"
      >
        <span className="min-w-0">{label}</span>
      </span>
      <div
        role={several ? "group" : undefined}
        aria-label={several ? label : undefined}
        className={cx(
          "flex min-h-8 min-w-0 flex-1 gap-2",
          end ? "items-center justify-end" : "items-start *:min-w-0 *:flex-1",
        )}
      >
        {children}
      </div>
    </div>
  );
}

export type PropertySwitchProps = {
  /** 读屏念的名称，和这一行的标题一样 */
  label: string;
  /** 选中的几个有的开、有的关时传 null */
  checked: boolean | null;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
};

/** 属性里的开关。有的开、有的关时是部分选中的复选框，点一下全部打开，再换回开关 */
export function PropertySwitch({ label, checked, onCheckedChange, disabled }: PropertySwitchProps) {
  const root = useRef<HTMLSpanElement>(null);
  const mixed = checked === null;
  /** 刚点过复选框：它换成开关以后，焦点要跟过去 */
  const follow = useRef(false);
  useLayoutEffect(() => {
    const lost = document.activeElement === null || document.activeElement === document.body;
    // 改得慢时，焦点可能已经去了别处，就不抢回来
    if (!mixed && follow.current && lost)
      root.current?.querySelector<HTMLElement>("[role=switch]")?.focus({ preventScroll: true });
    follow.current = false;
  }, [mixed]);
  return (
    <span ref={root} className="flex">
      {mixed ? (
        <Checkbox
          aria-label={label}
          indeterminate
          disabled={disabled}
          onCheckedChange={() => {
            follow.current = true;
            onCheckedChange(true);
          }}
        />
      ) : (
        <Switch
          aria-label={label}
          checked={checked}
          disabled={disabled}
          onCheckedChange={(next) => onCheckedChange(next)}
        />
      )}
    </span>
  );
}

/** 什么都没选中时，代替那几组属性 */
export const PropertyEmpty = ({ children = "选中内容后在这里修改" }: { children?: ReactNode }) => (
  <div className="flex min-h-50 flex-col items-center justify-center gap-2 px-4 text-center">
    <MousePointerClick size={24} className="text-ui-text-tertiary" />
    <div className="text-ui-xs text-ui-text-secondary">{children}</div>
  </div>
);
