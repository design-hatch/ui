import type { ReactNode } from "react";
import { cx } from "@ui/admin/lib";
import { SegmentedControl, type SegmentOption } from "@ui/admin/segmented-control";

/** 示例里的按钮点了什么都不做 */
export const nothing = () => {};

/** 矩阵里的一格：上面一行小字写这一格是什么 */
export function Case({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cx("flex min-w-0 flex-col gap-2", className)}>
      <p className="text-ui-sm text-ui-text-secondary">{label}</p>
      {children}
    </div>
  );
}

/** 矩阵的一个轴：换一个取值，下面的格子都跟着换 */
export function Axis<Value extends string>({
  label,
  options,
  value,
  onValueChange,
}: {
  label: string;
  options: readonly SegmentOption<Value>[];
  value: Value;
  onValueChange: (value: Value) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="w-10 text-ui-sm text-ui-text-secondary">{label}</span>
      <SegmentedControl
        aria-label={label}
        options={options}
        value={value}
        onValueChange={onValueChange}
      />
    </div>
  );
}

const SURFACES = {
  page: { name: "页面 page", box: "bg-ui-bg-page ground-ui-page" },
  surface: { name: "白板 surface", box: "bg-ui-bg-surface ground-ui-surface" },
  raised: { name: "浮层 raised", box: "bg-ui-bg-raised ground-ui-raised shadow-ui-lg" },
  sunken: { name: "凹陷 sunken", box: "bg-ui-bg-sunken ground-ui-sunken" },
};

export type Surface = keyof typeof SURFACES;

export const surfaceName = (surface: Surface) => SURFACES[surface].name;

/** 一块某种底色的面板。应用自己写容器时就是这样：画上底色，再写 ground-ui-*，里面的自己换颜色 */
export function Swatch({
  surface,
  className,
  children,
}: {
  surface: Surface;
  /** 里面怎么排：留白、间隔 */
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cx(
        "min-w-0 rounded-ui-lg p-5 max-md:p-4 forced-colors:border",
        SURFACES[surface].box,
        className,
      )}
    >
      {children}
    </div>
  );
}
