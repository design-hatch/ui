import { cx } from "@/components/ui/lib";

const count = "h-[18px] min-w-[18px] px-1.5";
const LOOKS = {
  count: cx(count, "bg-ui-error-solid font-ui-number text-ui-error-on-solid"),
  neutral: cx(count, "bg-ui-bg-sunken font-ui-number text-ui-text-secondary"),
  text: cx(count, "bg-ui-brand-muted text-ui-brand-text"),
  dot: "size-2 bg-ui-error-solid forced-colors:bg-[Highlight]",
};

export type BadgeProps =
  | { /** 只提醒有新内容 */ type: "dot" }
  | {
      /** count 是红底，表示要处理；neutral 是灰底，只说明有多少 */ type?: "count" | "neutral";
      value: number;
      /** 超过它就写成 99+ 这样，默认 99。标签页要看清一共多少，传 Infinity */
      max?: number;
    }
  | { /** 几个字的提醒，例如“新” */ type: "text"; value: string };

/** 徽标 Badge：数字超过 99 写成 99+，要写全的传 max */
export function Badge(props: BadgeProps) {
  const type = props.type ?? "count";
  const value = "value" in props ? props.value : undefined;
  const max = "max" in props ? (props.max ?? 99) : 99;
  return (
    <span
      className={cx(
        "inline-flex shrink-0 items-center justify-center rounded-ui-full text-ui-2xs font-semibold",
        LOOKS[type],
        type !== "dot" && "forced-colors:outline",
        // 一位数是正圆
        type === "count" && typeof value === "number" && value < 10 && "px-0",
      )}
    >
      {typeof value !== "number" ? value : value > max ? `${max}+` : value.toLocaleString("en-US")}
    </span>
  );
}
