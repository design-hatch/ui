import type { ReactNode } from "react";
import { cx } from "@ui/web/lib";
import { Chip } from "@ui/web/chip";
import teamTable from "../assets/photos/team-table.jpg";

/** 示例里的链接都跳到这里，也就是哪里都不去 */
export const NOWHERE = "#main";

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

/** 矩阵的一个轴：换一个取值，下面的格子都跟着换。取值多的窄屏上排成几行 */
export function Axis<Value extends string>({
  label,
  options,
  value,
  onValueChange,
}: {
  label: string;
  options: readonly { value: Value; label: string }[];
  value: Value;
  onValueChange: (value: Value) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex gap-3">
      <span className="flex h-ui-control-md w-10 shrink-0 items-center text-ui-sm text-ui-text-secondary">
        {label}
      </span>
      <div className="flex min-w-0 flex-wrap gap-2">
        {options.map((option) => (
          <Chip
            key={option.value}
            selected={option.value === value}
            onSelectedChange={() => onValueChange(option.value)}
          >
            {option.label}
          </Chip>
        ))}
      </div>
    </div>
  );
}

const SURFACES = {
  page: { name: "页面 page", box: "ground-ui-page" },
  surface: {
    name: "白板 surface",
    box: "ground-ui-surface bg-ui-bg-surface p-5 shadow-ui-sm ui-tablet:p-8",
  },
  raised: {
    name: "浮层 raised",
    box: "ground-ui-raised bg-ui-bg-raised p-5 shadow-ui-lg ui-tablet:p-8",
  },
  sunken: { name: "凹陷 sunken", box: "ground-ui-sunken bg-ui-bg-sunken p-5 ui-tablet:p-8" },
  brand: {
    name: "品牌色 brand",
    box: "ground-ui-brand bg-ui-brand-solid p-5 text-(--ui-ground-text) ui-tablet:p-8",
  },
  image: { name: "图片 image", box: "ground-ui-image p-5 ui-tablet:p-8" },
  media: {
    name: "照片 media",
    box: "dark ground-ui-media bg-ui-bg-media p-5 text-(--ui-ground-text) ui-tablet:p-8",
  },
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
  const picture = surface === "image" || surface === "media";
  return (
    <div className={cx("relative isolate min-w-0 rounded-ui-3xl", SURFACES[surface].box)}>
      {picture && (
        <div
          className={cx(
            "absolute inset-0 -z-1 overflow-hidden rounded-ui-3xl *:size-full *:object-cover",
            surface === "media" && "after:absolute after:inset-0 after:bg-ui-bg-media-overlay",
          )}
        >
          <img src={teamTable} alt="" />
        </div>
      )}
      <div className={cx("min-w-0", className)}>{children}</div>
    </div>
  );
}
