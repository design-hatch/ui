import { Ellipsis } from "lucide-react";
import { type ReactNode, type Ref, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { ObjectCard } from "@/components/ui/object-card";
import { SkeletonGroup, SkeletonBlock } from "@/components/ui/skeleton";
import { Tag } from "@/components/ui/tag";
import { type Content, STATUS_TONES } from "./content";
import { type ContentActions, ContentMenu } from "./content-columns";
import { timeAgo } from "./content-filter";

/** 靠图片辨认的内容用卡片：一行 4 张，窄了变少。和表格用的是同一份数据、同一套操作 */
export function ContentCards({
  rows,
  now,
  selection,
  scrollKey,
  loading,
  empty,
  footer,
  ref,
  ...actions
}: ContentActions & {
  rows: readonly Content[];
  /** 现在的时间，算“2 小时前”用 */
  now: string;
  /** 不传就不能勾选 */
  selection?: {
    selected: ReadonlySet<string>;
    onChange: (selected: ReadonlySet<string>) => void;
  };
  /** 变了就滚回最上面 */
  scrollKey: string;
  loading: boolean;
  /** 没有内容时放什么 */
  empty?: ReactNode;
  /** 跟在最后一张后面，一起滚动。手机上放分页 */
  footer?: ReactNode;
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
      aria-label="内容卡片"
      tabIndex={-1}
      // 手机上按 Tab 往下走时，停住的那个不藏在“新建”后面
      className="@container relative flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-6 pt-4 pb-6 outline-none max-md:scroll-pb-[calc(--spacing(18)+env(safe-area-inset-bottom))] max-md:px-4 max-md:pt-0 max-md:pb-[calc(--spacing(4)+env(safe-area-inset-bottom))]"
    >
      {empty && !loading ? (
        <div className="flex flex-1 items-center justify-center">{empty}</div>
      ) : loading ? (
        <SkeletonGroup className={GRID}>
          {Array.from({ length: Math.max(rows.length, 4) }, (_, index) => (
            <SkeletonBlock key={index} className="h-62 rounded-ui-md" />
          ))}
        </SkeletonGroup>
      ) : (
        <ul className={GRID}>
          {rows.map((item) => (
            // 关掉抽屉时按 data-content 找回这一张
            <li key={item.id} data-content={item.id} className="flex *:w-full">
              <ObjectCard
                title={item.name}
                description={item.note}
                status={
                  <Tag size="sm" tone={STATUS_TONES[item.status]}>
                    {item.status}
                  </Tag>
                }
                owner={{ name: item.owner }}
                time={timeAgo(item.updated, now)}
                cover={item.cover ?? null}
                checked={selection?.selected.has(item.id)}
                onCheckedChange={
                  selection &&
                  ((checked) => {
                    const next = new Set(selection.selected);
                    if (checked) next.add(item.id);
                    else next.delete(item.id);
                    selection.onChange(next);
                  })
                }
                onClick={actions.onView && (() => actions.onView?.(item))}
                actions={
                  <ContentMenu
                    item={item}
                    {...actions}
                    trigger={
                      <IconButton
                        icon={Ellipsis}
                        label={`${item.name}的更多操作`}
                        // “编辑”在这个菜单里，关掉编辑抽屉时回到这里
                        data-edit={item.id}
                        variant="outline"
                        size="sm"
                        tooltip={false}
                      />
                    }
                  />
                }
              />
            </li>
          ))}
        </ul>
      )}
      {footer}
    </section>
  );
}

const GRID = "grid grid-cols-1 gap-4 @md:grid-cols-2 @2xl:grid-cols-3 @4xl:grid-cols-4";
