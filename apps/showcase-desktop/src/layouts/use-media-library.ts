import { startTransition, useMemo, useOptimistic, useState } from "react";
import { toast } from "@/components/ui/toast";
import { attempt } from "./attempt";
import {
  filterPhotos,
  highlights,
  type Photo,
  PHOTO_SIZES,
  PHOTO_VIEWS,
  photoMonths,
  type PhotoView,
} from "./photos";
import { useKept } from "./use-kept";
import { useRemembered } from "./use-remembered";

/** 去服务器改，改好了再返回，这时 photos 里已经是新的。没成功时返回原因 */
type Change<Args extends unknown[]> = (...args: Args) => Promise<string | undefined>;

export type PhotoChanges = {
  onRename: Change<[id: string, name: string]>;
  onUnstar: Change<[photos: readonly Photo[]]>;
  onRemove: Change<[photos: readonly Photo[]]>;
  onImport: Change<[files: readonly File[]]>;
};

type Options = Pick<PhotoChanges, "onRename" | "onUnstar"> & {
  photos: readonly Photo[];
  selected?: readonly string[];
  query?: string;
};

const isView = (value: unknown): value is PhotoView =>
  PHOTO_VIEWS.some((view) => view.value === value);
const isSize = (value: unknown): value is number =>
  typeof value === "number" && PHOTO_SIZES[value] !== undefined;

const without = (all: readonly Photo[], gone: readonly Photo[]) =>
  all.filter((photo) => !gone.some(({ id }) => id === photo.id));

/** 媒体库的数据和操作，不管长什么样 */
export function useMediaLibrary({
  photos,
  selected: first = [],
  query = "",
  onRename,
  onUnstar,
}: Options) {
  /** 取消收藏不等服务器，先拿掉 */
  const [items, takeAway] = useOptimistic(photos, without);
  const [view, setView] = useRemembered<PhotoView>("photo-view", "month", isView);
  const [size, setSize] = useRemembered<number>("photo-size", 1, isSize);
  const [months, setMonths] = useKept<readonly string[]>("photo-months", []);
  const [selected, setSelected] = useKept<ReadonlySet<string>>("selected", () => new Set(first));
  const [renaming, setRenaming] = useState<string | null>(null);

  /** 找到的，按月分好 */
  const found = useMemo(
    () => photoMonths(filterPhotos(items, { query, months })),
    [items, query, months],
  );
  /** 画出来的。按月看时每个月只露几张；正在搜索时找到的都要看得到 */
  const groups = useMemo(
    () =>
      view === "month" && !query
        ? found.map((group) => ({ ...group, shown: highlights(group.photos) }))
        : found.map((group) => ({ ...group, shown: group.photos })),
    [found, view, query],
  );
  const shown = useMemo(
    () => (view === "year" ? [] : groups.flatMap((group) => group.shown)),
    [groups, view],
  );
  /** 选中的里面看得见的。操作只对它们生效 */
  const chosen = useMemo(() => shown.filter(({ id }) => selected.has(id)), [shown, selected]);
  const ids = useMemo(() => new Set(items.map(({ id }) => id)), [items]);

  return {
    view,
    setView,
    groups,
    count: found.reduce((sum, group) => sum + group.photos.length, 0),
    shown,
    chosen,
    selected,
    setSelected,
    selectAll: () => setSelected(new Set(shown.map(({ id }) => id))),
    /** 数据里还有它，只是没列出来 */
    isHidden: (id: string) => ids.has(id),
    /** 筛选菜单里能勾的月份 */
    everyMonth: useMemo(() => photoMonths(items).map(({ month }) => month), [items]),
    months,
    setMonths,
    size: PHOTO_SIZES[size] ?? PHOTO_SIZES[1],
    canGrow: size < PHOTO_SIZES.length - 1,
    canShrink: size > 0,
    resize: (by: 1 | -1) => setSize(Math.min(PHOTO_SIZES.length - 1, Math.max(0, size + by))),
    renaming,
    setRenaming,
    rename: (id: string, name: string) => attempt(() => onRename(id, name.trim())),
    unstar(list: readonly Photo[]) {
      startTransition(async () => {
        takeAway(list);
        const reason = await attempt(() => onUnstar(list));
        const what = list.length === 1 ? `“${list[0]?.name}”` : ` ${list.length} 张照片`;
        if (reason) toast.error(`没有取消收藏${what}：${reason}`);
        else toast.success(`已取消收藏${what}`);
      });
    },
  };
}
