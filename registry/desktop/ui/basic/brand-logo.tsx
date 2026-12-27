import { cx } from "@/components/ui/lib";

const SIZES = {
  16: { box: "size-4 rounded-ui-sm", mark: 10 },
  32: { box: "size-8 rounded-ui-md", mark: 18 },
  48: { box: "size-12 rounded-ui-xl", mark: 26 },
  72: { box: "size-18 rounded-ui-2xl", mark: 40 },
} as const;

const Mark = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="currentColor" className="block">
    <path d="M22 0H38A8 8 0 0 1 46 8V46A8 8 0 0 0 54 54H92A8 8 0 0 1 100 62V78A22 22 0 0 1 78 100H22A22 22 0 0 1 0 78V22A22 22 0 0 1 22 0Z" />
    <circle cx={77} cy={23} r={23} />
  </svg>
);

export type BrandLogoProps = {
  className?: string;
} & (
  | {
      type?: "mark";
      /** 16 用在标题栏，48 用在欢迎、登录、更新这些小窗口，72 用在启动画面和关于 */
      size?: keyof typeof SIZES;
    }
  | {
      /** 不带底的单色图形，占 16。系统托盘和 macOS 菜单栏只能放它 */
      type: "glyph";
      /** 不用品牌色，跟着外面的文字颜色，例如菜单栏上的黑或白 */
      inherit?: boolean;
    }
);

/**
 * 品牌标志 BrandLogo：旁边要写应用的名称，所以读屏跳过标志本身。
 * 现在画的是共享库默认的商标，照 workspace 的 foundations/logos/brand/symbol.svg。
 * 项目换成自己的应用图标时改这个文件，用到它的地方会一起变
 */
export function BrandLogo(props: BrandLogoProps) {
  const base = "inline-flex shrink-0 items-center justify-center";
  if (props.type === "glyph")
    return (
      <span
        aria-hidden
        className={cx(base, "size-4", !props.inherit && "text-ui-brand-text", props.className)}
      >
        <Mark size={14} />
      </span>
    );
  const { box, mark } = SIZES[props.size ?? 32];
  return (
    <span
      aria-hidden
      className={cx(base, "bg-ui-brand-solid text-ui-brand-on-solid", box, props.className)}
    >
      <Mark size={mark} />
    </span>
  );
}
