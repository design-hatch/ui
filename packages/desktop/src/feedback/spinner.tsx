import { mergeClasses } from "../common/lib.ts";

const SHAPES = {
  16: {
    width: 2,
    track: "M8 1.8a6.2 6.2 0 1 1 0 12.4 6.2 6.2 0 1 1 0-12.4z",
    arc: "M8 1.8a6.2 6.2 0 0 1 5.826 8.321",
  },
  20: {
    width: 2.5,
    track: "M10 2.25a7.75 7.75 0 1 1 0 15.5 7.75 7.75 0 1 1 0-15.5z",
    arc: "M10 2.25a7.75 7.75 0 0 1 7.283 10.401",
  },
  24: {
    width: 3,
    track: "M12 2.7a9.3 9.3 0 1 1 0 18.6 9.3 9.3 0 1 1 0-18.6z",
    arc: "M12 2.7a9.3 9.3 0 0 1 8.739 12.481",
  },
  40: {
    width: 4,
    track: "M20 4a16 16 0 1 1 0 32 16 16 0 1 1 0-32z",
    arc: "M20 4a16 16 0 0 1 15.035 21.472",
  },
} as const;

const TONES = {
  brand: "text-ui-border-selected",
  neutral: "text-ui-text-secondary",
  /** 次要按钮加载中，颜色跟着放在哪种底上走 */
  soft: "text-(color:--ui-soft-spinner)",
  /** 危险按钮加载中 */
  error: "text-ui-error-text",
  inverse: "text-ui-brand-on-solid",
};

export type SpinnerProps = {
  /** inverse 只用在品牌色、红色这类实色底上 */
  tone?: keyof typeof TONES;
  size?: keyof typeof SHAPES;
  className?: string;
};

/**
 * 加载图标 Spinner：转圈都用它，不另画。等待超过 1 秒才显示，免得闪一下。
 * 打开“减弱动态效果”时停住不转，所以旁边要有文字，例如“正在加载”
 */
export function Spinner({ tone = "brand", size = 20, className }: SpinnerProps) {
  const shape = SHAPES[size];
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={shape.width}
      strokeLinecap="round"
      className={mergeClasses(
        "shrink-0 animate-spin motion-reduce:animate-none",
        TONES[tone],
        className,
      )}
    >
      <path d={shape.track} opacity={tone === "inverse" ? 0.3 : 0.2} />
      <path d={shape.arc} />
    </svg>
  );
}
