"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronDown } from "lucide-react";
import { Children, type MouseEvent, type ReactNode } from "react";
import { cx, layer, mergeClasses } from "../common/lib.ts";
import { expandMotion } from "../parts/transitions.ts";
import { ScrollArea } from "../window/scroll-bar.tsx";

export type InspectorProps = {
  /** 一般 240 到 320 */
  width?: number;
  /** 读屏念的名称 */
  "aria-label"?: string;
  /** 几个 InspectorGroup；什么都没选中时放一句说明 */
  children: ReactNode;
  className?: string;
};

/**
 * 检查器 Inspector：显示并修改选中的对象，是窗口右侧单独的一张白卡，放不下时在里面滚。
 * 选中几个又不一样时：输入框、选择框、颜色框空着，占位文字写“多个值”；分段按钮的 value、
 * 开关的 checked 传 null。改了就全部改成新的
 */
export function Inspector({
  width = 288,
  "aria-label": label = "属性",
  children,
  className,
}: InspectorProps) {
  return (
    <section
      aria-label={label}
      style={{ width }}
      className={mergeClasses(
        "flex max-h-full shrink-0 flex-col overflow-hidden rounded-ui-xl bg-ui-bg-surface ground-ui-surface shadow-ui-sm forced-colors:border",
        className,
      )}
    >
      <ScrollArea focusable={false} className="min-h-0">
        <div className="divide-y divide-ui-border-subtle">{children}</div>
      </ScrollArea>
    </section>
  );
}

export type InspectorGroupProps = {
  /** 例如“外观”，选中几个时最上面一组写“已选 3 个对象” */
  title: ReactNode;
  defaultOpen?: boolean;
  /** 要记住收起了哪几组时才传 */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 几个 InspectorRow */
  children: ReactNode;
  className?: string;
  classNames?: { title?: string; content?: string };
};

/** 一组属性，点标题收起和展开 */
export function InspectorGroup({
  title,
  defaultOpen = true,
  open,
  onOpenChange,
  children,
  className,
  classNames = {},
}: InspectorGroupProps) {
  return (
    <Collapsible.Root
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={(next) => onOpenChange?.(next)}
      className={mergeClasses("py-2", className)}
    >
      <h3 className="px-4">
        <Collapsible.Trigger
          className={mergeClasses(
            "group/title flex min-h-8 w-full cursor-default items-center gap-1 text-left text-ui-sm font-ui-semibold text-ui-text-primary select-none focus-visible:outline-none",
            classNames.title,
          )}
        >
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
        <div className={mergeClasses("flex flex-col gap-2 px-4 py-2", classNames.content)}>
          {children}
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

export type InspectorRowProps = {
  /** 标题宽 56，写四个字以内；要更宽的用 classNames.label */
  label: string;
  /**
   * 一个控件，或者并排的两个数字框，占满右边。输入框、选择框、颜色框写 label 和 hideLabel，读屏念得到名称，
   * 又不会多显示一遍
   */
  children?: ReactNode;
  /** 靠右、不拉宽的，例如开关 */
  trailing?: ReactNode;
  className?: string;
  classNames?: { label?: string; content?: string };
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
export function InspectorRow({
  label,
  children,
  trailing,
  className,
  classNames = {},
}: InspectorRowProps) {
  const several = Children.count(children) > 1;
  return (
    <div className={mergeClasses("flex items-start gap-2", className)}>
      <span
        // 控件自己有名称，这里只给看的人。并排两个时，它是这一组的名称
        aria-hidden
        onMouseDown={focusControl}
        className={mergeClasses(
          "flex min-h-8 w-14 shrink-0 cursor-default items-center text-ui-xs wrap-anywhere text-ui-text-secondary select-none",
          classNames.label,
        )}
      >
        <span className="min-w-0">{label}</span>
      </span>
      {children !== undefined && (
        <div
          role={several ? "group" : undefined}
          aria-label={several ? label : undefined}
          className={mergeClasses(
            "flex min-h-8 min-w-0 flex-1 items-start gap-2 *:min-w-0 *:flex-1",
            classNames.content,
          )}
        >
          {children}
        </div>
      )}
      {trailing !== undefined && (
        <div
          className={cx(
            "flex min-h-8 items-center gap-2",
            children === undefined ? "min-w-0 flex-1 justify-end" : "shrink-0",
          )}
        >
          {trailing}
        </div>
      )}
    </div>
  );
}
