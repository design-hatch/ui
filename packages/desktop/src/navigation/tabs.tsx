"use client";

import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { type ReactNode, useRef } from "react";
import { cx, type IconComponent, lockedText, mergeClasses } from "../common/lib.ts";
import { slideMotion } from "../parts/transitions.ts";
import { useKeepInView } from "../parts/use-keep-in-view.ts";
import { selectedOf, useSelectedSpot } from "@ui/base-web/selected-spot";

export type TabItem<Value extends string = string> = {
  value: Value;
  label: string;
  icon?: IconComponent;
  /** 写在文字后面，一般放 Badge，例如这一页有几项 */
  badge?: ReactNode;
  disabled?: boolean;
};

export type TabsProps<Value extends string> = {
  /** 读屏念的名称，例如“项目资料” */
  label: string;
  /** 2 到 7 个 */
  items: readonly TabItem<Value>[];
  /** 当前的一页。它已经不在 items 里时，算第一个没禁用的 */
  value: NoInfer<Value>;
  /** 能不能换由页面决定：不改 value，下划线和内容都不会动 */
  onValueChange: (value: Value) => void;
  /** 当前这一页的内容。内容放在别处时不传 */
  children?: ReactNode;
  className?: string;
  classNames?: {
    /** 一排标签，左右要留白写在这里，例如 mx-6 */
    list?: string;
    /** 一个标签 */
    item?: string;
    /** 下面的内容 */
    content?: string;
  };
};

const line = "absolute bottom-0 h-0.5 bg-ui-border-selected forced-colors:bg-[Highlight]";

/**
 * 标签页 Tabs：在同一个对象的几个方面之间切换，例如“概览、文件、成员”，不能关闭；能关的用文档标签。
 * 整组只停一次 Tab，方向键移动，回车或空格才切换。放不下时横着滚动
 */
export function Tabs<Value extends string>({
  label,
  items,
  value,
  onValueChange,
  children,
  className,
  classNames,
}: TabsProps<Value>) {
  const scroller = useRef<HTMLDivElement>(null);
  const current = selectedOf(items, value);
  useKeepInView(scroller, "[data-selected]", current);
  const spot = useSelectedSpot(scroller, current);
  return (
    <BaseTabs.Root
      value={current}
      onValueChange={(next: Value) => next !== current && onValueChange(next)}
      className={mergeClasses("flex min-h-0 min-w-0 flex-col", className)}
    >
      {/* 下面的线盖在滚动的一层外面画，下划线才能压在它上面 */}
      <div
        className={mergeClasses(
          "relative isolate shrink-0 after:absolute after:inset-x-0 after:bottom-0 after:-z-1 after:border-b after:border-ui-border-subtle",
          classNames?.list,
        )}
      >
        <BaseTabs.List
          ref={scroller}
          aria-label={label}
          className="relative flex gap-1 overflow-x-auto [scrollbar-width:none] motion-safe:scroll-smooth"
        >
          {items.map(({ value: own, label: text, icon: Icon, badge, disabled }) => {
            const selected = own === current;
            return (
              <BaseTabs.Tab
                key={own}
                value={own}
                disabled={disabled}
                // 当前那一页不在了时，第一个看着是选中的，Base UI 不当成换了
                onClick={() => own === current && own !== value && onValueChange(own)}
                data-selected={selected || undefined}
                className={mergeClasses(
                  "group/tab relative flex min-h-10 shrink-0 cursor-default items-center py-1 text-ui-sm whitespace-nowrap outline-none select-none",
                  disabled
                    ? "text-ui-text-disabled"
                    : cx(selected ? "text-ui-brand-text" : "text-ui-text-secondary", lockedText),
                  classNames?.item,
                )}
              >
                <span
                  className={cx(
                    "flex min-h-8 items-center gap-1.5 rounded-ui-md px-3 -outline-offset-2 outline-ui-border-focus group-focus-visible/tab:outline-2",
                    !disabled &&
                      !selected &&
                      "transition-colors duration-ui-fast group-hover/tab:bg-ui-bg-hover group-active/tab:bg-ui-bg-pressed",
                    selected ? "font-ui-semibold" : "font-ui-medium",
                  )}
                >
                  {Icon && <Icon size={16} className="shrink-0" />}
                  {/* 先占住加粗后的宽度，换过去时旁边的不会挪 */}
                  <span
                    data-text={text}
                    className="after:invisible after:block after:h-0 after:overflow-hidden after:font-ui-semibold after:content-[attr(data-text)]"
                  >
                    {text}
                  </span>
                  {badge}
                </span>
                {selected && !spot && <span className={cx(line, "inset-x-0")} />}
              </BaseTabs.Tab>
            );
          })}
          {spot && (
            <span
              aria-hidden
              style={{ width: spot.width, translate: spot.left }}
              className={cx(line, "left-0", spot.slide && slideMotion)}
            />
          )}
        </BaseTabs.List>
      </div>
      {children !== undefined && (
        <BaseTabs.Panel
          key={current}
          value={current}
          className={mergeClasses(
            "relative flex min-h-0 flex-1 flex-col rounded-ui-xs outline-ui-border-focus focus-visible:outline-2",
            classNames?.content,
          )}
        >
          {children}
        </BaseTabs.Panel>
      )}
    </BaseTabs.Root>
  );
}
