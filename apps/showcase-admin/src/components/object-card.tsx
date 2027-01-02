import { type ReactNode, useState } from "react";
import type { Target } from "@ui/admin/action-target";
import { Avatar } from "@ui/admin/avatar";
import { Card } from "@ui/admin/card";
import { Checkbox } from "@ui/admin/checkbox";
import { cx } from "@ui/admin/lib";

type Props = Target & {
  title: string;
  /** 一到两行，写清它是什么、给谁用 */
  description?: string;
  /** 用 sm 的 Tag */
  status?: ReactNode;
  owner?: { name: string; src?: string };
  /** 已经排好格式的时间，例如“2 小时前” */
  time?: string;
  /** 选中的描边。没有图的卡片没有勾选，要能选中时把 onClick 写成切换 */
  checked?: boolean;
  className?: string;
} & (
    | {
        /** 图片的地址。传 null 或者没加载出来时显示渐变的占位 */
        cover: string | null;
        /** 传了就能勾选 */
        onCheckedChange?: (checked: boolean) => void;
        /** 右上角的更多：DropdownMenu，按钮用描边的 sm 图标按钮 */
        actions?: ReactNode;
      }
    | { cover?: undefined; onCheckedChange?: undefined; actions?: undefined }
  );

/** 平时收着，鼠标或键盘停到卡片里才出现；触屏没有悬停，一直露着 */
const onHover =
  "opacity-0 group-hover/card:opacity-100 group-has-focus-visible/card:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:opacity-100";

/** 对象卡片 ObjectCard：列表换成卡片显示时用。整张能点，勾选和更多各点各的 */
export function ObjectCard({
  title,
  description,
  status,
  owner,
  time,
  cover,
  checked,
  onCheckedChange,
  actions,
  className,
  ...target
}: Props) {
  const control = cx("relative z-1 h-fit transition-opacity duration-ui-fast", !checked && onHover);
  const people = (owner || time) && (
    <div className="mt-auto flex items-center gap-2 text-ui-xs">
      {owner && (
        <>
          <Avatar name={owner.name} image={owner.src} size="sm" />
          <span className="min-w-0 truncate text-ui-text-secondary">{owner.name}</span>
        </>
      )}
      {time && <span className="ml-auto shrink-0 text-ui-text-tertiary">{time}</span>}
    </div>
  );
  return (
    <Card
      {...target}
      role="article"
      level={3}
      selected={checked}
      // 有勾选的，选没选中由勾选念
      selectOnClick={!onCheckedChange}
      header={
        cover !== undefined && (
          <div className="relative flex h-34 justify-between bg-linear-to-bl from-ui-brand-border to-ui-border-subtle p-3">
            {cover !== null && <Cover key={cover} src={cover} />}
            {onCheckedChange && (
              <span className={control}>
                <Checkbox
                  aria-label={`选择 ${title}`}
                  checked={checked ?? false}
                  onCheckedChange={onCheckedChange}
                />
              </span>
            )}
            {actions && <span className={cx("ml-auto", control)}>{actions}</span>}
          </div>
        )
      }
      title={title}
      badge={status}
      className={className}
      classNames={{
        heading: cx("min-h-0 px-4 pt-4", !description && !people && "pb-4"),
        title: "flex-1 text-ui-md",
        content: cx("gap-3 px-4 pb-4", description ? "pt-1" : "pt-3"),
      }}
    >
      {description || people ? (
        <>
          {description && (
            <p className="line-clamp-2 text-ui-sm text-ui-text-secondary">{description}</p>
          )}
          {people}
        </>
      ) : undefined}
    </Card>
  );
}

function Cover({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className="absolute inset-0 size-full object-cover"
    />
  );
}
