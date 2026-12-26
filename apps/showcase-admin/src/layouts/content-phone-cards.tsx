import { Ellipsis } from "lucide-react";
import { type ReactNode, type Ref, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { ActionTarget, stretched } from "@/components/ui/action-target";
import { Avatar } from "@/components/ui/avatar";
import { IconButton } from "@/components/ui/icon-button";
import { cx } from "@/components/ui/lib";
import { SkeletonBlock, SkeletonGroup } from "@/components/ui/skeleton";
import { StatusDot } from "@/components/ui/status-dot";
import { type Content, formatAmount, STATUS_TONES } from "./content";
import { type ContentActions, ContentMenu } from "./content-columns";

/** 手机上的表格换成这样一张一张的，只留最要紧的几个字段。没有勾选，操作都在“更多”里 */
export function ContentPhoneCards({
  rows,
  scrollKey,
  loading,
  empty,
  footer,
  ref,
  ...actions
}: ContentActions & {
  rows: readonly Content[];
  /** 变了就滚回最上面 */
  scrollKey: string;
  loading: boolean;
  /** 没有内容时放什么 */
  empty?: ReactNode;
  /** 跟在最后一张后面，一起滚动，放分页 */
  footer: ReactNode;
  /** 删掉一张以后，焦点放在这一块上 */
  ref?: Ref<HTMLElement>;
}) {
  const box = useRef<HTMLElement>(null);
  useImperativeHandle(ref, () => box.current as HTMLElement);
  const last = useRef(scrollKey);
  useLayoutEffect(() => {
    if (last.current === scrollKey) return;
    last.current = scrollKey;
    box.current?.scrollTo(0, 0);
  }, [scrollKey]);
  return (
    <section
      ref={box}
      aria-label="内容列表"
      tabIndex={-1}
      // 按 Tab 往下走时，停住的那个不藏在“新建”后面
      className="relative flex min-h-0 flex-1 scroll-pb-[calc(--spacing(18)+env(safe-area-inset-bottom))] flex-col gap-3 overflow-y-auto px-4 pb-[calc(--spacing(4)+env(safe-area-inset-bottom))] outline-none"
    >
      {empty && !loading ? (
        <div className="flex flex-1 items-center justify-center">{empty}</div>
      ) : loading ? (
        <SkeletonGroup className="flex flex-col gap-3">
          {Array.from({ length: Math.min(Math.max(rows.length, 4), 6) }, (_, index) => (
            <SkeletonBlock key={index} className="h-29 rounded-ui-md" />
          ))}
        </SkeletonGroup>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((item) => (
            // 关掉抽屉时按 data-content 找回这一张
            <li key={item.id} data-content={item.id}>
              <PhoneCard item={item} {...actions} />
            </li>
          ))}
        </ul>
      )}
      {footer}
    </section>
  );
}

const PhoneCard = ({ item, ...actions }: ContentActions & { item: Content }) => (
  <article className="relative flex flex-col gap-2 rounded-ui-md bg-ui-bg-surface p-4 inset-ring inset-ring-ui-border-default">
    <div className="flex items-center gap-2">
      <h2 className="min-w-0 flex-1 truncate text-ui-lg font-semibold text-ui-text-primary">
        <ActionTarget
          onClick={actions.onView && (() => actions.onView?.(item))}
          className={cx(actions.onView && cx(stretched, "after:rounded-ui-md"))}
        >
          {item.name}
        </ActionTarget>
      </h2>
      <StatusDot tone={STATUS_TONES[item.status]}>{item.status}</StatusDot>
    </div>
    <p className="flex items-center justify-between gap-2 text-ui-sm text-ui-text-secondary">
      <span className="min-w-0 truncate">{item.department}</span>
      <span className="shrink-0 font-ui-number text-ui-md font-medium text-ui-text-primary">
        {formatAmount(item.amount)} 元
      </span>
    </p>
    <div className="flex items-center gap-2 text-ui-sm">
      <Avatar name={item.owner} size="sm" />
      <span className="min-w-0 truncate text-ui-text-primary">{item.owner}</span>
      <span className="shrink-0 font-ui-number text-ui-text-secondary">{item.updated}</span>
      {/* 浮在整张卡片的点按范围上面，手指点的范围往外扩一圈 */}
      <span className="relative z-1 ml-auto flex">
        <ContentMenu
          item={item}
          {...actions}
          trigger={
            <IconButton
              icon={Ellipsis}
              label={`${item.name}的更多操作`}
              // “编辑”在这个菜单里，关掉编辑抽屉时回到这里
              data-edit={item.id}
              size="sm"
              tooltip={false}
              className="before:absolute before:-inset-2"
            />
          }
        />
      </span>
    </div>
  </article>
);
