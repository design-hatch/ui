"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import type { ReactNode } from "react";
import { cx, focusOuter, type IconComponent, layer, layerHover } from "@/components/ui/lib";
import { FileLabel } from "@/components/ui/parts/file-label";

export type DialogListItem = {
  icon?: IconComponent;
  /** 名称，太长时截掉中间，留着后缀 */
  name: string;
  /** 写在右边，例如“刚刚改过” */
  detail?: string;
};

/** 对话框里的清单 DialogList：列出这次会影响哪几个，例如还没保存的文档。对话框写 wide，太长时在中间滚动 */
export function DialogList({ items }: { items: readonly DialogListItem[] }) {
  return (
    <ul className="rounded-ui-md bg-ui-bg-sunken p-1 forced-colors:border">
      {items.map(({ icon: Icon, name, detail }, index) => (
        <li key={index} className="flex min-h-8 items-center gap-2 px-2">
          {Icon && <Icon size={16} className="shrink-0 text-ui-text-secondary" />}
          <span className="flex min-w-0 flex-1 text-ui-sm text-ui-text-primary">
            <FileLabel name={name} />
          </span>
          {detail && (
            <span className="max-w-1/2 shrink-0 truncate text-ui-xs text-ui-text-secondary">
              {detail}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

export type DialogVersion<Value extends string = string> = {
  value: Value;
  /** 哪一份，例如“这台电脑” */
  source: string;
  /** 跟在后面的小标签，例如“最新” */
  tag?: string;
  /** 标题，例如“今天 14:30” */
  title: string;
  /** 标题下面的几行，例如“张三 · 2.4 MB” */
  lines?: readonly string[];
};

export type DialogCompareProps<Value extends string> = {
  /** 一般是两份，并排 */
  versions: readonly DialogVersion<Value>[];
} & (
  | { value?: undefined; onValueChange?: undefined; label?: undefined }
  | {
      /** 要从里面选一份时传，还没选是 null。只是给人看的不传，选哪份写在按钮上 */
      value: NoInfer<Value> | null;
      onValueChange: (value: Value) => void;
      /** 看不见，只给读屏念，例如“保留哪一份” */
      label: string;
    }
);

const BLOCK = "flex min-w-0 flex-col gap-0.5 rounded-ui-md bg-ui-bg-sunken p-3 text-left";

/** 对话框里的对比 DialogCompare：两个版本并排，例如同步冲突。对话框写 wide */
export function DialogCompare<Value extends string>({
  versions,
  value,
  onValueChange,
  label,
}: DialogCompareProps<Value>) {
  if (value === undefined)
    return (
      <ul className="grid grid-cols-2 gap-3">
        {versions.map((version) => (
          <li key={version.value} className={cx(BLOCK, "forced-colors:border")}>
            <VersionText {...version} />
          </li>
        ))}
      </ul>
    );
  return (
    <RadioGroup<Value | null>
      aria-label={label}
      value={value}
      onValueChange={(next) => next !== null && onValueChange?.(next)}
      className="grid grid-cols-2 gap-3"
    >
      {versions.map((version) => (
        <Radio.Root
          key={version.value}
          value={version.value}
          nativeButton
          render={<button type="button" />}
          className={cx(
            BLOCK,
            layer,
            layerHover,
            focusOuter,
            "cursor-default select-none",
            // 选中的描边画在里面，粗细变了字也不动
            "before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit]",
            version.value === value
              ? "before:border-2 before:border-ui-border-selected in-data-window-inactive:before:border-ui-border-strong"
              : "forced-colors:before:border",
          )}
        >
          <VersionText {...version} />
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}

const VersionText = ({ source, tag, title, lines }: DialogVersion): ReactNode => (
  <>
    <span className="flex min-h-5 min-w-0 items-center gap-2 text-ui-xs text-ui-text-secondary">
      <span className="min-w-0 wrap-anywhere">{source}</span>
      {tag && (
        <span className="shrink-0 rounded-ui-sm bg-ui-bg-surface px-1.5 text-ui-2xs font-medium text-ui-brand-text">
          {tag}
        </span>
      )}
    </span>
    <span className="text-ui-sm font-medium wrap-anywhere text-ui-text-primary">{title}</span>
    {lines?.map((line, index) => (
      <span key={index} className="text-ui-xs wrap-anywhere text-ui-text-secondary">
        {line}
      </span>
    ))}
  </>
);
