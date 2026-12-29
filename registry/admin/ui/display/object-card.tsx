"use client";

import { type ReactNode, useState } from "react";
import { ActionTarget, stretched, type Target } from "@/components/ui/action-target";
import { Avatar } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { cx } from "@/components/ui/lib";

export type ObjectCardProps = Target & {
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
  href,
  renderLink,
  onClick,
  className,
}: ObjectCardProps) {
  const live = href !== undefined || !!onClick;
  const control = cx("relative z-1 h-fit transition-opacity duration-ui-fast", !checked && onHover);
  return (
    <article
      className={cx(
        "group/card relative isolate flex flex-col rounded-ui-md bg-ui-bg-surface",
        // 描边盖在图片上面，不然会被图挡住
        "after:pointer-events-none after:absolute after:inset-0 after:z-1 after:rounded-[inherit] after:transition-[box-shadow] after:duration-ui-fast",
        checked
          ? "after:inset-ring-2 after:inset-ring-ui-border-selected forced-colors:after:border-2"
          : cx(
              "after:inset-ring after:inset-ring-ui-border-default forced-colors:after:border",
              live && "hover:after:inset-ring-ui-border-strong",
            ),
        className,
      )}
    >
      {cover !== undefined && (
        <div className="relative flex h-34 justify-between overflow-hidden rounded-t-ui-md bg-linear-to-bl from-ui-brand-border to-ui-border-subtle p-3">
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
      )}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <h3 className="min-w-0 flex-1 truncate text-ui-md font-semibold text-ui-text-primary">
              <ActionTarget
                href={href}
                renderLink={renderLink}
                onClick={onClick}
                // 有勾选的，选没选中由勾选念
                pressed={onCheckedChange ? undefined : checked}
                className={cx(live && cx(stretched, "after:rounded-ui-md"))}
              >
                {title}
              </ActionTarget>
            </h3>
            {status}
          </div>
          {description && (
            <p className="line-clamp-2 text-ui-sm text-ui-text-secondary">{description}</p>
          )}
        </div>
        {(owner || time) && (
          <div className="mt-auto flex items-center gap-2 text-ui-xs">
            {owner && (
              <>
                <Avatar name={owner.name} src={owner.src} size="sm" />
                <span className="min-w-0 truncate text-ui-text-secondary">{owner.name}</span>
              </>
            )}
            {time && <span className="ml-auto shrink-0 text-ui-text-tertiary">{time}</span>}
          </div>
        )}
      </div>
    </article>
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
