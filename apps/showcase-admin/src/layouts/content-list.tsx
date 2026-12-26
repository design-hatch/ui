import { Calendar, Columns3, LayoutGrid, List, Plus, RefreshCw, Rows3 } from "lucide-react";
import { type ReactNode, useLayoutEffect, useMemo, useRef, useState } from "react";
import { BulkActionBar } from "@/components/ui/bulk-action-bar";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { nowTime, today } from "@/components/ui/date";
import { DropdownMenu, MenuCheck, MenuChoices } from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { useFocusKeep } from "@/components/ui/focus-return";
import { IconButton } from "@/components/ui/icon-button";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Table, type TableSort } from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { ViewBar } from "@/components/ui/view-bar";
import { attempt } from "./attempt";
import type { Content } from "./content";
import { ContentCards } from "./content-cards";
import { ContentPhoneCards } from "./content-phone-cards";
import { contentColumns, wideColumns, ON_TABLET } from "./content-columns";
import { type ContentDetailLink, ContentDrawer } from "./content-drawer";
import { contentFields } from "./filter-fields";
import { hiddenColumns, matches, neighbours, NO_FILTER, totalOf } from "./content-filter";
import type { ContentRecord } from "./content-records";
import { ContentToolbar } from "./content-toolbar";
import { EditContentDrawer } from "./edit-content-drawer";
import { ExportDialog, type ExportRequest } from "./export-dialog";
import { NewCategoryDialog } from "./new-category-dialog";
import { NewViewDialog } from "./new-view-dialog";
import { firstSeen, scrollToItem } from "./scroll-spot";
import { ALL_VIEW, type ContentView, type ListState, useContentList } from "./use-content-list";
import { useScreen } from "./use-screen";

const DENSITIES = [
  { value: "sm", label: "紧凑" },
  { value: "md", label: "默认" },
  { value: "lg", label: "宽松" },
] as const;
type Density = (typeof DENSITIES)[number]["value"];

const MODES = [
  { value: "table", label: "表格", icon: List },
  { value: "cards", label: "卡片", icon: LayoutGrid },
  { value: "calendar", label: "日历", icon: Calendar },
] as const;

const NO_VIEWS: readonly ContentView[] = [];

/** 名称和操作一直在，其余的能藏起来 */
const isOptional = ({ key }: { key: string }) => key !== "name" && key !== "actions";

const NONE: readonly string[] = [];

const notYet = () => toast.text("这里还没做");

export type ContentListProps = {
  contents: readonly Content[];
  sort?: TableSort;
  /** 打开时已经勾选的几条 */
  selected?: readonly string[];
  /** 打开时就弹出“新建分类” */
  creating?: boolean;
  /** 打开时就在抽屉里编辑哪一条，值是 id */
  editing?: string;
  /** 打开时已经往下滚了多少像素 */
  scrolled?: number;
  /** 标题带下面的一条带，用顶部导航时放二级分类的标签页 */
  tabs?: ReactNode;
  /**
   * 打开时停在什么样子：筛选、页码、每页条数、藏起来的列、哪个视图、表格还是卡片。
   * 没写的用默认的。一般从网址里读
   */
  initial?: Partial<ListState>;
  /** 上面这些变了。写进网址，刷新后还在，也能发给别人 */
  onStateChange?: (state: ListState) => void;
  /** 保存的视图，接在标题右边。不传时没有，从“更多筛选”里也能存第一个 */
  views?: readonly ContentView[];
  /** 列很多：名称和操作固定在两边，行高紧凑，底下有合计 */
  wide?: boolean;
  /** 能在表格和卡片之间切换。这时工具带只留搜索和一个“筛选” */
  switchable?: boolean;
  /** 打开时就展开着状态的下拉，还是“更多筛选”。手机上“更多筛选”是占满整屏的筛选页 */
  opened?: "status" | "more";
  /** 点名称时在抽屉里看。viewing 是打开时就在看的那一条，值是 id */
  drawer?: {
    viewing?: string;
    records: (content: Content) => readonly ContentRecord[];
    detail: ContentDetailLink;
  };
  /** 点了“导入” */
  onImport?: () => void;
  /** 点“导出”打开的对话框。opened 是打开时就弹着，total 是不管筛选一共几条 */
  exports?: {
    total: number;
    /** rows 是选的那个范围里的，只有这里加载过的 */
    onExport: (request: ExportRequest, rows: readonly Content[]) => Promise<string | undefined>;
    opened?: boolean;
  };
  /** 筛不出来时用插画代替图标 */
  noResultImage?: ReactNode;
  /** 现在的时间，写成 2026-12-23 16:30，不传就是真的现在。“近 30 天”“2 小时前”从它算 */
  now?: string;
  /** 登录的人，条件里写成“我” */
  me?: string;
};

/**
 * 内容列表：搜索、筛选、排序、翻页、勾选和批量删除都能走一遍，数据只在这一页里变。
 * 平板上先少几列，手机上换成卡片，只能看、筛、改一条，没有批量操作和列设置
 */
export function ContentList({
  contents,
  sort: firstSort,
  selected: firstSelected = [],
  creating: firstCreating = false,
  editing: firstEditing,
  scrolled = 0,
  tabs,
  initial,
  onStateChange,
  views = NO_VIEWS,
  wide = false,
  switchable = false,
  opened,
  drawer,
  onImport = notYet,
  exports,
  noResultImage,
  now = `${today()} ${nowTime()}`,
  me,
}: ContentListProps) {
  const list = useContentList({
    contents,
    views,
    initial: { ...(firstSort && { sort: firstSort }), ...(wide && { pageSize: 50 }), ...initial },
    selected: firstSelected,
    onStateChange,
  });
  const { found, rows, items, filter, selected, loading, mode, page, pageSize } = list;
  const screen = useScreen();
  const phone = screen === "phone";
  /** 平板上先不显示的列里，又打开了哪几个。只管平板，电脑上照旧 */
  const [reopened, setReopened] = useState(NONE);
  const onTablet = screen === "tablet" ? ON_TABLET[wide ? "wide" : "basic"] : NONE;
  const hidden = hiddenColumns(list.hidden, onTablet, reopened);
  const showColumn = (key: string, shown: boolean) => {
    if (onTablet.includes(key))
      setReopened(shown ? [...reopened, key] : reopened.filter((one) => one !== key));
    if (shown) list.setHidden(list.hidden.filter((one) => one !== key));
    else if (!onTablet.includes(key)) list.setHidden([...list.hidden, key]);
  };
  const [density, setDensity] = useState<Density>(wide ? "sm" : "md");
  const [creating, setCreating] = useState(firstCreating);
  const [editing, setEditing] = useState(firstEditing);
  /** 正在抽屉里看哪一条，和它原来排第几 */
  const [viewing, setViewing] = useState({ id: drawer?.viewing, was: -1 });
  /** 正在确认删除的几条 */
  const [deleting, setDeleting] = useState<readonly Content[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [namingView, setNamingView] = useState(false);
  const [savingView, setSavingView] = useState(false);
  const [exporting, setExporting] = useState(exports?.opened ?? false);

  const table = useRef<HTMLTableElement>(null);
  const cards = useRef<HTMLElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const body = useRef<HTMLDivElement>(null);
  /** 表格或卡片，看现在是哪一种 */
  const main = mode === "cards" || phone ? cards : table;
  /** 这一条的名称，在表格里和在卡片上是两个按钮 */
  const nameOf = (id: string) =>
    body.current?.querySelector<HTMLElement>(
      `span[data-content="${id}"] button, li[data-content="${id}"] :is(h2, h3) button`,
    );
  /** 焦点最后停在哪一条 */
  const at = useRef<string>(undefined);
  // 停用、移走以后，这一行可能不在结果里了，焦点留在列表上。
  // 窗口变宽变窄，表格和卡片互换时，留在同一条上
  const keepFocus = useFocusKeep(body, () => nameOf(at.current ?? "") ?? main.current);
  /** 表格的滚动区是它外面那一层 */
  const scroller = () => (main === table ? table.current?.parentElement : cards.current);
  useLayoutEffect(() => {
    if (scrolled) table.current?.parentElement?.scrollTo(0, scrolled);
  }, [scrolled]);
  /** 滚到了哪一条 */
  const top = useRef<string>(undefined);
  const before = useRef(main);
  // 表格和卡片互换以后，还从那一条看起
  useLayoutEffect(() => {
    if (before.current === main) return;
    before.current = main;
    if (top.current) scrollToItem(scroller(), top.current);
  });

  const fields = useMemo(() => contentFields(contents, now.slice(0, 10), me), [contents, now, me]);
  const all = selected.size > pageSize && selected.size === found.length;

  const current = items.find(({ id }) => id === viewing.id);
  const { index, previous, next } = neighbours(found, viewing.id ?? "", viewing.was);
  if (index >= 0 && index !== viewing.was) setViewing({ ...viewing, was: index });
  const move = (item: Content) => {
    setViewing({ id: item.id, was: viewing.was });
    // 翻到了别的页，表格跟着翻，关掉抽屉就看得到它
    list.reveal(found.indexOf(item));
  };

  const askExport = () => (exports ? setExporting(true) : notYet());
  const clearFilters = () => list.refilter(() => NO_FILTER);
  const askDelete = (targets: readonly Content[]) => {
    setDeleting(targets);
    setConfirming(true);
  };
  const remove = async () => {
    const reason = await attempt(() => list.remove(new Set(deleting.map(({ id }) => id))));
    if (reason) toast.error(`没有删除：${reason}`);
    else toast.success(`已删除 ${deleting.length.toLocaleString("en-US")} 项`);
    return !reason;
  };
  const saveView = async () => {
    setSavingView(true);
    const reason = await attempt(list.saveView);
    setSavingView(false);
    const name = list.views.find(({ value }) => value === list.view)?.label;
    if (reason) toast.error(`没有保存：${reason}`);
    else toast.success(`已保存到“${name}”`);
  };

  const actions = {
    onView: drawer && (({ id }: Content) => setViewing({ id, was: -1 })),
    onEdit: ({ id }: Content) => setEditing(id),
    onToggle: (item: Content) => toast.success(`已${list.toggle(item)}“${item.name}”`),
    onDelete: (item: Content) => askDelete([item]),
  };
  const columns = wide
    ? wideColumns(
        actions,
        { quantity: totalOf(found, "quantity"), amount: totalOf(found, "amount") },
        screen === "tablet",
      )
    : contentColumns(actions);

  let empty: ReactNode;
  if (items.length === 0)
    empty = (
      <EmptyState
        action={
          <Button icon={Plus} onClick={() => setCreating(true)}>
            新建
          </Button>
        }
      />
    );
  else if (rows.length === 0)
    empty = (
      <EmptyState
        type="noresult"
        illustration={noResultImage}
        description="换个条件，或清空筛选后再看。"
        action={
          <Button variant="outline" onClick={clearFilters}>
            清空筛选
          </Button>
        }
      />
    );

  /** 手机上跟在最后一张卡片后面。右边留出“新建”的位置，滚到底时不会挡住 */
  const pager = found.length > 0 && !loading && (
    <div className="flex h-10 shrink-0 items-center justify-between gap-2 pr-14">
      <span className="text-ui-sm text-ui-text-secondary">
        共 {found.length.toLocaleString("en-US")} 条
      </span>
      {found.length > pageSize && (
        <Pagination
          type="simple"
          page={page}
          pageCount={Math.ceil(found.length / pageSize)}
          onPageChange={list.setPage}
        />
      )}
    </div>
  );

  return (
    <>
      <PageHeader
        type="list"
        title="全部内容"
        views={
          list.views.length > 0 && (
            <ViewBar
              views={list.views}
              value={list.view ?? ""}
              onValueChange={list.showView}
              modified={list.modified}
              onReset={list.resetView}
              onSave={list.canSaveView ? saveView : undefined}
              saving={savingView}
              onCreate={() => setNamingView(true)}
            />
          )
        }
        actions={
          !phone && (
            <>
              <Button variant="outline" onClick={onImport}>
                导入
              </Button>
              <Button variant="outline" onClick={askExport}>
                导出
              </Button>
              <Button icon={Plus} onClick={() => setCreating(true)}>
                新建
              </Button>
            </>
          )
        }
      />
      {tabs}
      <ContentToolbar
        ref={search}
        filter={filter}
        onChange={list.refilter}
        fields={fields}
        compact={switchable}
        opened={opened}
        countOf={(next) => items.filter((item) => matches(item, next)).length}
        onSaveView={() => setNamingView(true)}
        actions={
          <>
            {switchable && (
              <SegmentedControl
                iconOnly
                aria-label="显示方式"
                options={MODES}
                value={mode}
                onValueChange={(next) => (next === "calendar" ? notYet() : list.setMode(next))}
              />
            )}
            <IconButton icon={RefreshCw} label="刷新" onClick={list.refresh} />
            {mode === "table" && (
              <>
                <DropdownMenu
                  align="end"
                  trigger={
                    <IconButton
                      icon={Rows3}
                      label="行高"
                      // 平板上只有宽表留着它
                      className={wide ? undefined : "max-xl:hidden"}
                    />
                  }
                >
                  <MenuChoices options={DENSITIES} value={density} onValueChange={setDensity} />
                </DropdownMenu>
                <DropdownMenu align="end" trigger={<IconButton icon={Columns3} label="列设置" />}>
                  {columns.filter(isOptional).map(({ key, title }) => (
                    <MenuCheck
                      key={key}
                      checked={!hidden.includes(key)}
                      onCheckedChange={(shown) => showColumn(key, shown)}
                    >
                      {title}
                    </MenuCheck>
                  ))}
                </DropdownMenu>
              </>
            )}
          </>
        }
      />
      <div
        ref={body}
        onFocus={({ target }) => {
          keepFocus.onFocus();
          const item = target.closest<HTMLElement>("[data-content], [data-edit]");
          at.current = item?.dataset.content ?? item?.dataset.edit;
        }}
        onBlur={keepFocus.onBlur}
        onScrollCapture={({ target }) => {
          if (target === scroller()) top.current = firstSeen(target as Element);
        }}
        className="flex min-h-0 flex-1 flex-col"
      >
        {mode === "cards" ? (
          <ContentCards
            ref={cards}
            rows={rows}
            now={now}
            // 手机上没有批量操作，也就不用勾选
            selection={phone ? undefined : { selected, onChange: list.setSelected }}
            scrollKey={list.scrollKey}
            loading={loading}
            empty={empty}
            footer={phone && pager}
            {...actions}
          />
        ) : phone ? (
          <ContentPhoneCards
            ref={cards}
            rows={rows}
            scrollKey={list.scrollKey}
            loading={loading}
            empty={empty}
            footer={pager}
            {...actions}
          />
        ) : (
          <Table
            ref={table}
            label="内容列表"
            columns={columns.filter(({ key }) => !hidden.includes(key))}
            rows={rows}
            rowKey={({ id }) => id}
            rowState={({ id }) => (id === current?.id ? "current" : "default")}
            sort={list.sort}
            onSortChange={list.setSort}
            selection={{
              selected,
              onChange: list.setSelected,
              rowLabel: ({ name }) => name,
            }}
            density={density}
            scrollKey={list.scrollKey}
            loading={loading}
            empty={empty}
            className="flex-1"
          />
        )}
      </div>
      {phone && (
        <div className="absolute right-4 bottom-[calc(--spacing(4)+env(safe-area-inset-bottom))] z-10">
          <IconButton
            variant="primary"
            size="lg"
            icon={Plus}
            label="新建"
            tooltip={false}
            onClick={() => setCreating(true)}
          />
        </div>
      )}
      {/* 一条都没有时不用翻页 */}
      {!phone && found.length > 0 && (
        <div className="relative shrink-0 border-t border-ui-border-default px-6 py-3">
          <BulkActionBar
            count={selected.size}
            total={found.length}
            all={all}
            onSelectAll={() => list.setSelected(new Set(found.map(({ id }) => id)))}
            onSelectPage={() => list.setSelected(new Set(rows.map(({ id }) => id)))}
            onClear={() => list.setSelected(new Set())}
            className="absolute bottom-[calc(100%+17px)] left-1/2 z-20 -translate-x-1/2"
          >
            <Button variant="outline" size="sm" onClick={notYet}>
              修改状态
            </Button>
            <Button variant="outline" size="sm" onClick={notYet}>
              移动
            </Button>
            <Button variant="outline" size="sm" onClick={askExport}>
              导出
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => askDelete(found.filter(({ id }) => selected.has(id)))}
            >
              删除
            </Button>
          </BulkActionBar>
          <Pagination
            page={page}
            onPageChange={list.setPage}
            total={found.length}
            pageSize={pageSize}
            onPageSizeChange={list.setPageSize}
            // 卡片一行 4 张，8 张正好两行
            {...(switchable && { pageSizes: [8, 20, 40, 100] })}
          />
        </div>
      )}
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        type="danger"
        title={
          deleting.length === 1
            ? `删除“${deleting[0]?.name}”？`
            : `删除 ${deleting.length.toLocaleString("en-US")} 项内容？`
        }
        description="删除后不能恢复，引用它们的报表也会失效。"
        confirmLabel="删除"
        onConfirm={remove}
        focusAfterConfirm={main}
      />
      <NewViewDialog
        open={namingView}
        onOpenChange={setNamingView}
        // 存第一个视图时会补上“全部”，这个名称也不能用
        taken={[ALL_VIEW, ...list.views].map(({ label }) => label)}
        onCreate={async (name) => {
          await list.addView(name);
          toast.success(`已新建视图“${name}”`);
        }}
      />
      <NewCategoryDialog open={creating} onOpenChange={setCreating} />
      {exports && (
        <ExportDialog
          open={exporting}
          onOpenChange={setExporting}
          selected={selected.size}
          found={found.length}
          total={exports.total}
          shown={columns.filter(({ key }) => !hidden.includes(key)).map(({ key }) => key)}
          onExport={(request) =>
            exports.onExport(
              request,
              {
                selected: found.filter(({ id }) => selected.has(id)),
                found,
                all: items,
              }[request.range],
            )
          }
        />
      )}
      <EditContentDrawer
        content={items.find(({ id }) => id === editing)}
        onClose={() => setEditing(undefined)}
        onSave={list.replace}
        // 改完可能不在这一页了，按钮还在就回到按钮上
        focusAfterClose={(id) =>
          body.current?.querySelector<HTMLElement>(`[data-edit="${id}"]`) ?? main.current
        }
      />
      {drawer && (
        <ContentDrawer
          content={current}
          onClose={() => setViewing({ id: undefined, was: -1 })}
          onSave={list.replace}
          previous={previous}
          next={next}
          onMove={move}
          records={drawer.records}
          now={now}
          detail={drawer.detail}
          focusAfterClose={({ id }) => nameOf(id) ?? main.current}
        />
      )}
    </>
  );
}
