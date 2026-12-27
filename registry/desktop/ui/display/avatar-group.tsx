import { Avatar } from "@/components/ui/avatar";
import { cx } from "@/components/ui/lib";

/** 描边要和底下的颜色一样，看起来才像隔开的 */
const RINGS = { panel: "*:ring-ui-bg-surface", page: "*:ring-ui-bg-page" } as const;

export type AvatarGroupProps = {
  /** 按重要的先后排 */
  people: readonly { name: string; src?: string }[];
  /** 最多露出几个，其余写成 +N */
  max?: number;
  /** 一共多少人。people 只取了前几个时才传 */
  total?: number;
  /** 放在哪种底上：白色的卡片、表格用 panel，窗口底色上用 page */
  on?: keyof typeof RINGS;
  /** 只用来排布，例如 ml-auto */
  className?: string;
};

/** 头像组 AvatarGroup：几个人一起负责、一起查看时用。读屏连起来念，例如“张伟、李娜等 8 人” */
export function AvatarGroup({
  people,
  max = 3,
  total = people.length,
  on = "panel",
  className,
}: AvatarGroupProps) {
  const shown = people.slice(0, max);
  const rest = Math.max(0, total - shown.length);
  if (shown.length + rest === 0) return null;
  const names = shown.map(({ name }) => name).join("、");
  return (
    <span
      role="img"
      aria-label={rest === 0 ? names : names ? `${names}等 ${total} 人` : `${total} 人`}
      className={cx("inline-flex shrink-0 -space-x-1 *:ring-2", RINGS[on], className)}
    >
      {shown.map(({ name, src }, index) => (
        <Avatar key={`${index}-${name}`} name={name} src={src} size="sm" />
      ))}
      {rest > 0 && (
        <span
          aria-hidden
          className="flex h-6 min-w-6 items-center justify-center rounded-ui-full bg-ui-bg-sunken px-1 text-ui-2xs leading-none font-semibold text-ui-brand-text select-none forced-colors:border"
        >
          {rest > 99 ? "99+" : `+${rest}`}
        </span>
      )}
    </span>
  );
}
