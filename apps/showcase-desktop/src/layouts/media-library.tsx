import {
  Download,
  Ellipsis,
  Image,
  ListFilter,
  Plus,
  Share2,
  Star,
  StarOff,
  Trash2,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { tabStopIn } from "@ui/base-web/focus-return";
import { Breadcrumb } from "@ui/desktop/breadcrumb";
import { Button } from "@ui/desktop/button";
import { Card, CardTitle } from "@ui/desktop/card";
import { ContextMenu } from "@ui/desktop/context-menu";
import { DropCover } from "@ui/desktop/drop-zone";
import { DropdownMenu, MenuCheck, MenuDivider, MenuItem } from "@ui/desktop/dropdown-menu";
import { Grid } from "@ui/desktop/grid";
import { IconButton } from "@ui/desktop/icon-button";
import { ImageFill } from "@ui/desktop/image-fill";
import { cx } from "@ui/desktop/lib";
import { PageState } from "@ui/desktop/page-state";
import { ScrollArea } from "@ui/desktop/scroll-bar";
import { SegmentedControl } from "@ui/desktop/segmented-control";
import { toast } from "@ui/desktop/toast";
import { Toolbar } from "@ui/desktop/toolbar";
import { useShortcut } from "@ui/desktop/use-shortcut";
import { SelectionToolbar } from "../components/selection-toolbar";
import { attempt } from "./attempt";
import { type Actions, CommandItems, useCommands, usePaletteEntries } from "./commands";
import { confirmRemove } from "./confirm-remove";
import { ContentColumn } from "./content-column";
import { toggled } from "./documents";
import { NoResult } from "./no-result";
import { PhotoViewer, useFocusAfterViewer } from "./photo-viewer";
import { highlights, monthLabel, type Photo, PHOTO_VIEWS, photoYears, takenText } from "./photos";
import { shareEntries, ShareItems, ShareSub } from "./share-items";
import { useHere } from "./use-here";
import { type PhotoChanges, useMediaLibrary } from "./use-media-library";
import { useWheelZoom } from "./use-wheel-zoom";

export type MediaLibraryProps = PhotoChanges & {
  photos: readonly Photo[];
  /** 打开时选中哪几张，写它们的 id */
  selected?: readonly string[];
  query?: string;
  onClearQuery?: () => void;
  /** 这里没有找到时，点了到全部内容里去搜 */
  onSearchAll?: () => void;
  now: string;
  /** 还没做的几样：分享、导出、显示简介 */
  onMore: () => void;
};

const TITLE = "已收藏";

/** 媒体库：照片按月分组，月份吸在顶上。双击看大图，⌘ 加滚轮改大小 */
export function MediaLibrary({
  photos,
  selected,
  query = "",
  onClearQuery,
  onSearchAll,
  now,
  onRename,
  onUnstar,
  onRemove,
  onImport,
  onMore,
}: MediaLibraryProps) {
  const library = useMediaLibrary({ photos, selected, query, onRename, onUnstar });
  const { view, setView, groups, shown, chosen, months, setMonths, setSelected } = library;
  const box = useRef<HTMLDivElement>(null);
  const here = useHere();
  /** 看着哪一张，和打开时的搜索词。搜索词改了、它没有了，都回到宫格，之后也不再弹出来 */
  const [viewing, setViewing] = useState<{ id: string; query: string } | null>(null);
  const open = viewing?.query === query ? shown.find(({ id }) => id === viewing.id) : undefined;
  if (viewing && !open) setViewing(null);
  useFocusAfterViewer(!!open, box);

  /** 正在看的那一张也是选中的那一张，回到宫格时停在它上面 */
  const show = (id: string) => {
    setViewing({ id, query });
    setSelected(new Set([id]));
  };
  /** 等宫格露出来，焦点才停得上去，也就滚到了选中的那一张 */
  const backToGrid = () => requestAnimationFrame(() => tabStopIn(box.current)?.focus());
  const close = () => setViewing(null);
  /** 看着的这一张要没了，接着看旁边的 */
  const leave = (list: readonly Photo[]) => {
    if (!open || !list.includes(open)) return;
    const at = shown.indexOf(open);
    const next = shown[at + 1] ?? shown[at - 1];
    if (next) show(next.id);
    else close();
  };

  const canResize = view !== "year" && !open;
  useWheelZoom(box, (by) => canResize && library.resize(by));

  const remove = (list: readonly Photo[]) =>
    void confirmRemove({
      names: list.map(({ name }) => name),
      unit: "张照片",
      run: async () => {
        const reason = await onRemove(list);
        if (!reason) leave(list);
        return reason;
      },
      here,
      box,
    });
  const unstar = (list: readonly Photo[]) => {
    leave(list);
    library.unstar(list);
  };

  const actionsOf = (list: readonly Photo[]): Actions => {
    const [first] = list;
    if (!first) return {};
    return {
      open: { run: () => show(first.id), disabled: list.length > 1 || !!open },
      rename: { run: () => library.setRenaming(first.id), disabled: list.length > 1 || !!open },
      export: onMore,
      info: onMore,
      delete: () => remove(list),
    };
  };
  useCommands({
    ...actionsOf(chosen),
    ...(!open && view !== "year" && { "select-all": library.selectAll }),
    "zoom-in": { run: () => library.resize(1), disabled: !canResize || !library.canGrow },
    "zoom-out": { run: () => library.resize(-1), disabled: !canResize || !library.canShrink },
  });

  const menu = (list: readonly Photo[]) => (
    <CommandItems
      icons
      actions={actionsOf(list)}
      groups={[
        ["open"],
        [
          "rename",
          <ShareSub key="share" onShare={onMore} />,
          "export",
          "info",
          <MenuItem key="unstar" icon={StarOff} onSelect={() => unstar(list)}>
            取消收藏
          </MenuItem>,
        ],
        ["delete"],
      ]}
    />
  );

  const picker = useRef<HTMLInputElement>(null);
  /** 前面还有几批没导完。一批一批接着来，导入的时候再拖进来的不会丢 */
  const [importing, setImporting] = useState(0);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const take = (files: readonly File[]) => {
    if (files.length === 0) return;
    setImporting((count) => count + 1);
    queue.current = queue.current.then(async () => {
      const reason = await attempt(() => onImport(files));
      setImporting((count) => count - 1);
      if (reason) toast.error(`没有导入：${reason}`);
      else toast.success(`已导入 ${files.length} 张照片`);
    });
  };
  const pick = () => picker.current?.click();
  usePaletteEntries([
    {
      key: "import",
      label: "导入照片",
      icon: Plus,
      keywords: "daoruzhaopian drzp",
      onSelect: pick,
    },
    ...(chosen.length
      ? [
          {
            key: "unstar",
            label: "取消收藏",
            icon: StarOff,
            keywords: "quxiaoshoucang qxsc",
            onSelect: () => unstar(chosen),
          },
          ...shareEntries(onMore),
        ]
      : []),
  ]);
  // 焦点不在宫格里也能取消。正在写字、开着菜单和对话框时不接
  useShortcut("escape", () => setSelected(new Set()), { disabled: chosen.length < 2 });

  const share = {
    key: "share",
    icon: Share2,
    label: "分享",
    disabled: chosen.length === 0,
    menu: <ShareItems onShare={onMore} />,
  };
  const toolbar = open ? (
    <Toolbar
      title={
        <>
          <Breadcrumb
            items={[{ label: TITLE, icon: Star, onSelect: close }, { label: open.name }]}
          />
          <h1 className="sr-only">{open.name}</h1>
        </>
      }
      tools={[
        share,
        { key: "unstar", icon: StarOff, label: "取消收藏", onSelect: () => unstar([open]) },
      ]}
    />
  ) : chosen.length > 1 ? (
    <SelectionToolbar
      title={query ? "搜索结果" : TITLE}
      count={chosen.length}
      onClear={() => setSelected(new Set())}
      tools={[
        share,
        { key: "unstar", icon: StarOff, label: "取消收藏", onSelect: () => unstar(chosen) },
        { key: "export", icon: Download, label: "导出", onSelect: onMore },
      ]}
      actions={
        <Button variant="danger" size="lg" icon={Trash2} onClick={() => remove(chosen)}>
          删除
        </Button>
      }
    />
  ) : (
    <Toolbar
      title={query ? "搜索结果" : TITLE}
      badge={library.count}
      tools={[
        {
          key: "filter",
          icon: ListFilter,
          label: "筛选",
          selected: months.length > 0 || undefined,
          menu: (
            <>
              {library.everyMonth.map((month) => (
                <MenuCheck
                  key={month}
                  keepOpen
                  checked={months.includes(month)}
                  onCheckedChange={() => setMonths(toggled(months, month))}
                >
                  {monthLabel(month, now)}
                </MenuCheck>
              ))}
              <MenuDivider />
              <MenuItem disabled={months.length === 0} onSelect={() => setMonths([])}>
                清空筛选
              </MenuItem>
            </>
          ),
        },
        share,
      ]}
      actions={
        <Button size="lg" icon={Plus} loading={importing > 0} onClick={pick}>
          导入
        </Button>
      }
    >
      <SegmentedControl
        variant="elevated"
        label="怎么分组"
        options={PHOTO_VIEWS}
        value={view}
        onValueChange={setView}
      />
    </Toolbar>
  );

  const cards = useMemo(
    () =>
      groups.map(({ month, photos: all, shown: list }) => ({
        title: monthLabel(month, now),
        detail: `${all.length} 张`,
        items: list.map((photo) => ({ ...photo, key: photo.id, label: photo.name })),
      })),
    [groups, now],
  );
  const empty =
    query || months.length > 0 ? (
      <NoResult
        query={query}
        filtering={months.length > 0}
        onClearFilter={() => setMonths([])}
        onClearQuery={onClearQuery}
        onSearchAll={onSearchAll}
      />
    ) : (
      <PageState
        icon={Star}
        title="还没有收藏的照片"
        message="导入照片，或者把别处的照片收藏进来"
        actions={
          <Button icon={Plus} loading={importing > 0} onClick={pick}>
            导入
          </Button>
        }
      />
    );

  return (
    <ContentColumn plain toolbar={toolbar}>
      <input
        ref={picker}
        type="file"
        hidden
        multiple
        accept="image/*"
        onChange={({ currentTarget: input }) => {
          const files = [...(input.files ?? [])];
          // 清空才能再选同一张
          input.value = "";
          take(files);
        }}
      />
      <div ref={box} className="relative flex min-h-0 flex-1 flex-col">
        {view === "year" && library.count > 0 ? (
          <PhotoYears
            groups={groups}
            onOpen={(month) => {
              setView("month");
              const [first] = highlights(
                groups.find((group) => group.month === month)?.photos ?? [],
              );
              if (first) setSelected(new Set([first.id]));
              backToGrid();
            }}
          />
        ) : (
          <ContextMenu
            menu={() =>
              chosen.length ? (
                menu(chosen)
              ) : (
                <>
                  <MenuItem icon={Plus} onSelect={pick}>
                    导入
                  </MenuItem>
                  <MenuDivider />
                  <CommandItems icons groups={[["select-all"], ["zoom-in", "zoom-out"]]} />
                </>
              )
            }
          >
            <Grid
              label="照片"
              // 看大图时留在原处，回来还停在那里
              inert={!!open}
              className={cx("min-h-0 flex-1", open && "invisible")}
              groups={cards}
              // 封面以外还有：上下各 8、名称一行 28
              itemHeight={library.size.cover + 44}
              minItemWidth={library.size.min}
              selected={library.selected}
              onSelectedChange={setSelected}
              hidden={library.isHidden}
              plainNames
              onOpen={show}
              onPreview={show}
              onDelete={() => remove(chosen)}
              onRename={library.rename}
              renaming={library.renaming}
              onRenamingChange={library.setRenaming}
              empty={empty}
            >
              {(photo) => (
                <Card
                  header={<ImageFill src={photo.src} icon={Image} className="w-full" />}
                  actions={
                    <DropdownMenu
                      align="end"
                      trigger={
                        <IconButton
                          icon={Ellipsis}
                          size="sm"
                          variant="elevated"
                          label={`“${photo.name}”的更多操作`}
                        />
                      }
                    >
                      {menu(library.selected.has(photo.id) ? chosen : [photo])}
                    </DropdownMenu>
                  }
                >
                  <CardTitle trailing={takenText(photo.taken, now)}>{photo.name}</CardTitle>
                </Card>
              )}
            </Grid>
          </ContextMenu>
        )}
        {open && (
          <PhotoViewer
            photos={shown.map((photo) => ({ ...photo, detail: takenText(photo.taken, now) }))}
            current={open.id}
            onCurrentChange={show}
            onClose={close}
            onDelete={() => remove([open])}
          />
        )}
        <DropCover
          title={`松开，添加到“${TITLE}”`}
          accept="image/*"
          // 看大图时下面的说明贴着边，铺满才盖得住
          className={cx(open && "inset-0")}
          onSelect={(files) => take(files)}
          onReject={(_, { title, reason }) => toast.error(`${title}，${reason}`)}
        />
      </div>
    </ContentColumn>
  );
}

/** 按年看：一个月一张，点了去看那个月 */
function PhotoYears({
  groups,
  onOpen,
}: {
  groups: ReturnType<typeof useMediaLibrary>["groups"];
  onOpen: (month: string) => void;
}) {
  return (
    // 和宫格一样往外多占一点，焦点和影子才不会被切掉
    <ScrollArea focusable={false} className="-mt-1 -mr-3 -ml-1 min-h-0 flex-1">
      <div className="flex flex-col gap-4 pt-1 pr-3 pb-3 pl-1">
        {photoYears(groups).map(({ year, months, count }) => (
          <section key={year} aria-label={`${year}年`} className="flex flex-col gap-2">
            <h2 className="flex items-center gap-2 px-2 text-ui-md font-ui-semibold text-ui-text-primary">
              {year}年
              <span className="text-ui-xs font-ui-regular text-ui-text-secondary">{count} 张</span>
            </h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-3">
              {months.map(({ month, photos }) => (
                <Card
                  key={month}
                  onClick={() => onOpen(month)}
                  header={
                    <ImageFill src={photos[0]?.src ?? null} icon={Image} className="h-40 w-full" />
                  }
                >
                  <CardTitle trailing={`${photos.length} 张`}>{monthLabel(month, year)}</CardTitle>
                </Card>
              ))}
            </div>
          </section>
        ))}
      </div>
    </ScrollArea>
  );
}
