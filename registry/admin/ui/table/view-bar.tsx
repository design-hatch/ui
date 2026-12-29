"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { Lock, Plus } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { cx, focusInner } from "@/components/ui/lib";
import { useKeepInView } from "@/components/ui/parts/use-keep-in-view";

export type ViewItem = {
  value: string;
  label: string;
  /** 这个视图里有多少条 */
  count?: number;
  /** 大家共用、自己不能改的，前面加一把锁 */
  locked?: boolean;
};

export type ViewBarProps = {
  views: readonly ViewItem[];
  value: string;
  onValueChange: (value: string) => void;
  /** 当前视图的筛选、排序或列设置改过，还没保存：名称旁边出现圆点，右边出现“还原”和“保存到视图” */
  modified?: boolean;
  onReset?: () => void;
  /** 当前视图不能改时不传，只留“还原” */
  onSave?: () => void;
  /** 正在保存 */
  saving?: boolean;
  /** 把现在的条件存成新视图。传了才有加号 */
  onCreate?: () => void;
  /** 读屏念的名称 */
  label?: string;
  className?: string;
};

const CURRENT = "[data-pressed]";

/** 视图栏 ViewBar：把常用的筛选、排序和列设置存成视图。放进 PageHeader 的 views，接在标题右边 */
export function ViewBar({
  views,
  value,
  onValueChange,
  modified = false,
  onReset,
  onSave,
  saving = false,
  onCreate,
  label = "视图",
  className,
}: ViewBarProps) {
  const list = useRef<HTMLDivElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  useKeepInView(list, CURRENT, value);

  /** 点完“还原”“保存到视图”，两个按钮会一起消失，焦点回到当前视图 */
  const acting = useRef(false);
  useLayoutEffect(() => {
    if (modified || !acting.current) return;
    acting.current = false;
    if (document.activeElement === document.body)
      list.current?.querySelector<HTMLElement>(CURRENT)?.focus();
  }, [modified]);

  return (
    <div
      className={cx(
        // 手机上“保存到视图”放到下一行，不挤掉视图
        "flex min-w-0 flex-1 items-center gap-1 max-md:flex-wrap",
        className,
      )}
    >
      <ToggleGroup
        ref={list}
        aria-label={label}
        value={[value]}
        // 再点一次当前的视图，不会取消
        onValueChange={([next]) => next !== undefined && onValueChange(next)}
        className="flex min-w-0 gap-1 overflow-x-auto [scrollbar-width:none] max-md:flex-1 motion-safe:scroll-smooth"
      >
        {views.map(({ value: own, label: text, count, locked }) => {
          const selected = own === value;
          return (
            <Toggle
              key={own}
              value={own}
              className={cx(
                "relative flex h-8 shrink-0 items-center gap-1.5 rounded-ui-md px-3 text-ui-md whitespace-nowrap transition-colors duration-ui-fast",
                focusInner,
                selected
                  ? "bg-ui-brand-muted font-medium text-ui-brand-text forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1"
                  : "text-ui-text-secondary hover:bg-ui-bg-hover active:bg-ui-bg-pressed",
              )}
            >
              {locked && <Lock size={14} className="shrink-0" />}
              {text}
              {count !== undefined && (
                <span
                  className={cx(
                    "font-ui-number text-ui-xs font-normal",
                    !selected && "text-ui-text-tertiary",
                  )}
                >
                  {count.toLocaleString("en-US")}
                </span>
              )}
              {selected && modified && (
                <>
                  <span className="size-1.5 rounded-ui-full bg-ui-border-selected forced-colors:bg-[Highlight]" />
                  <span className="sr-only">，有改动</span>
                </>
              )}
            </Toggle>
          );
        })}
      </ToggleGroup>
      {onCreate && <IconButton icon={Plus} label="新建视图" size="sm" onClick={onCreate} />}
      {modified && (
        <div
          ref={actions}
          onClickCapture={() => {
            acting.current = true;
          }}
          className="ml-auto flex shrink-0 items-center gap-1 pl-2 max-md:basis-full max-md:justify-end"
        >
          {onReset && (
            <Button variant="ghost" size="sm" disabled={saving} onClick={onReset}>
              还原
            </Button>
          )}
          {onSave && (
            <Button variant="secondary" size="sm" loading={saving} onClick={onSave}>
              保存到视图
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
