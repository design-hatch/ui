import { Image as ImageIcon } from "lucide-react";
import type { ReactNode } from "react";
import { ImageFill } from "@ui/desktop/image-fill";
import { cx } from "@ui/desktop/lib";
import { SegmentedControl, type SegmentOption } from "@ui/desktop/segmented-control";
import photo from "../assets/photos/riverside.jpg";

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
    <section aria-label={label} className={cx("flex min-w-0 flex-col gap-2", className)}>
      <h3 className="text-ui-xs text-ui-text-secondary">{label}</h3>
      {children}
    </section>
  );
}

/** 几格并排，窗口窄了就少排几列 */
export const Cases = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-[repeat(auto-fill,minmax(19rem,1fr))] items-start gap-x-6 gap-y-8">
    {children}
  </div>
);

/** 矩阵的一个轴：换一个取值，下面的格子都跟着换 */
export function Axis<Value extends string>({
  label,
  options,
  value,
  onValueChange,
}: {
  label: string;
  options: readonly SegmentOption<Value>[];
  value: NoInfer<Value>;
  onValueChange: (value: Value) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-12 shrink-0 text-ui-xs text-ui-text-secondary">{label}</span>
      <SegmentedControl
        label={label}
        options={options}
        value={value}
        onValueChange={onValueChange}
      />
    </div>
  );
}

export type Ground = "page" | "surface" | "raised" | "sunken" | "image";

export const GROUND_NAMES: Record<Ground, string> = {
  page: "窗口底色 page",
  surface: "白卡片 surface",
  raised: "浮起来的面板 raised",
  sunken: "凹陷 sunken",
  image: "图片 image",
};

const LOOKS: Record<Ground, string> = {
  page: "ground-ui-page",
  surface: "bg-ui-bg-surface ground-ui-surface p-4 shadow-ui-sm",
  raised: "bg-ui-bg-raised ground-ui-raised p-4 shadow-ui-floating",
  sunken: "bg-ui-bg-sunken ground-ui-sunken p-4",
  image: "ground-ui-image p-4",
};

/** 一块某种底色的面板，里面的组件自己跟着换。应用自己写容器也是这样：画上底色，再写一个 ground-ui-* */
export function Swatch({
  ground,
  className,
  children,
}: {
  ground: Ground;
  /** 里面怎么排 */
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cx("relative isolate min-w-0 rounded-ui-xl", LOOKS[ground], className)}>
      {ground === "image" && (
        <ImageFill
          src={photo}
          icon={ImageIcon}
          className="absolute inset-0 -z-1 rounded-[inherit]"
        />
      )}
      {children}
    </div>
  );
}

/** 选择框、分段按钮这些要选项的，都用这一份 */
export const CHOICES: readonly SegmentOption[] = [
  { value: "one", label: "第一项" },
  { value: "two", label: "第二项" },
  { value: "three", label: "第三项" },
];
