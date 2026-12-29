import { Avatar } from "@/components/ui/avatar";

export type AvatarGroupProps = {
  /** 按重要的先后排 */
  people: readonly { name: string; src?: string }[];
  /** 最多露出几个，其余写成 +N */
  max?: number;
  /** 一共多少人。people 只取了前几个时才传 */
  total?: number;
};

/** 头像组 AvatarGroup：几个人一起参加时用。描边是白板的颜色，要放在白板或卡片上 */
export function AvatarGroup({ people, max = 3, total = people.length }: AvatarGroupProps) {
  const shown = people.slice(0, max);
  const rest = total - shown.length;
  const names = shown.map(({ name }) => name).join("、");
  return (
    <span
      role="img"
      aria-label={rest > 0 ? `${names}等 ${total} 人` : names}
      className="inline-flex items-center -space-x-2 *:ring-2 *:ring-ui-bg-surface"
    >
      {shown.map(({ name, src }, index) => (
        <Avatar key={`${index}-${name}`} name={name} src={src} size="sm" />
      ))}
      {rest > 0 && (
        <span className="relative flex h-8 min-w-8 items-center justify-center rounded-ui-full bg-ui-bg-disabled px-1 font-ui-number text-ui-sm font-semibold text-ui-text-secondary forced-colors:border">
          +{rest}
        </span>
      )}
    </span>
  );
}
