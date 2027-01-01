import {
  ArrowUpDown,
  CloudCheck,
  Copy,
  Download,
  FolderInput,
  Inbox as InboxIcon,
  LayoutGrid,
  List,
  ListFilter,
  Plus,
  Trash2,
} from "lucide-react";
import { type ReactNode, useCallback, useRef } from "react";
import { tabStopIn, useFocusKeep } from "@ui/base-web/focus-return";
import { Banner } from "@ui/desktop/banner";
import { Button } from "@ui/desktop/button";
import { ContextMenu } from "@ui/desktop/context-menu";
import { confirm } from "@ui/desktop/dialog";
import { DropCover } from "@ui/desktop/drop-zone";
import type { IconComponent } from "@ui/desktop/lib";
import { PageState } from "@ui/desktop/page-state";
import { StatusBar, StatusBarItem } from "@ui/desktop/status-bar";
import type { TableWidths } from "@ui/desktop/table";
import { toast } from "@ui/desktop/toast";
import { Toolbar } from "@ui/desktop/toolbar";
import { useShortcut } from "@ui/desktop/use-shortcut";
import { SelectionToolbar } from "../components/selection-toolbar";
import { attempt } from "./attempt";
import { type Actions, CommandItems, useCommand, useCommands, usePaletteEntries } from "./commands";
import { ContentColumn } from "./content-column";
import { type DocumentItem, hasFilter, NO_FILTER } from "./documents";
import { InboxGrid, InboxGridSkeleton } from "./inbox-grid";
import { DocumentMenu, FilterMenu, SortMenu } from "./inbox-menus";
import { InboxTable } from "./inbox-table";
import { LoadError, type LoadErrorProps } from "./load-error";
import { NoResult } from "./no-result";
import { shareEntries } from "./share-items";
import { useHere } from "./use-here";
import { type InboxChanges, type InboxFilter, useInbox } from "./use-inbox";
import { useKept } from "./use-kept";
import { useRemembered } from "./use-remembered";
import { useWindowParts } from "./window-parts";

/** 状态栏右边那一项 */
export type InboxSync = {
  icon: IconComponent;
  label: string;
  /** 停上去时的说明 */
  title?: string;
  /** 能点的，例如“1 项有冲突” */
  onSelect?: () => void;
};
const SYNCED: InboxSync = { icon: CloudCheck, label: "已同步" };

export type InboxProps = InboxChanges & {
  documents: readonly DocumentItem[];
  /** 收件箱，或者一个项目的名称 */
  title?: string;
  /** 打开时选中哪几份，写它们的 id */
  selected?: readonly string[];
  /** 打开时已经勾了哪些筛选 */
  filter?: InboxFilter;
  /** 搜索框里写的。写了字以后标题是“搜索结果” */
  query?: string;
  onClearQuery?: () => void;
  now: string;
  /** 首次加载，画骨架。标题行和侧边栏这时照样能点 */
  loading?: boolean;
  /** 没有加载出来，换成说明和“重试” */
  failed?: LoadErrorProps;
  /** 没有连接到网络：没下载的几份置灰，别的照样能改 */
  offline?: boolean;
  sync?: InboxSync;
  /** 标题行下面的横幅 */
  banner?: ReactNode;
  onOpen: (item: DocumentItem) => void;
  /** 从系统里拖文件进来。加好了 documents 里就有了，没成功时返回原因。不传就不收 */
  onUpload?: (files: readonly File[]) => Promise<string | undefined>;
  /** 还没做的几样：分享、移动、导出、显示简介 */
  onMore: () => void;
};

type View = "list" | "grid";
const isView = (value: unknown): value is View => value === "list" || value === "grid";
const NOTHING: readonly DocumentItem[] = [];

const nameOf = (list: readonly DocumentItem[]) =>
  list.length === 1 ? `“${list[0]?.name}”` : ` ${list.length} 个文件`;

/** 收件箱：列表和宫格、筛选、排序和批量操作。选中 2 份起，标题行换成批量操作 */
export function Inbox({
  documents,
  title: name = "收件箱",
  selected,
  filter: firstFilter,
  query = "",
  onClearQuery,
  now,
  loading = false,
  failed,
  offline = false,
  sync = SYNCED,
  banner,
  onOpen,
  onRename,
  onAdd,
  onRemove,
  onUpload,
  onMore,
}: InboxProps) {
  const ready = !loading && !failed;
  const isLocked = useCallback((item: DocumentItem) => offline && !!item.cloudOnly, [offline]);
  const inbox = useInbox({
    documents: ready ? documents : NOTHING,
    selected,
    query,
    filter: firstFilter,
    isLocked,
    now,
    onRename,
    onAdd,
    onRemove,
  });
  const { rows, chosen, filter, setFilter, sort, setSort, setSelected } = inbox;
  const create = useCommand("new");
  const filtering = hasFilter({ ...filter, query: "" });
  const [view, setView] = useRemembered<View>("inbox-view", "list", isView);
  /** 拖过的列宽。搜不到、换到宫格时表格不在，要在这里记着 */
  const [widths, setWidths] = useKept<TableWidths>("widths", {});
  const { statusBar } = useWindowParts();
  const box = useRef<HTMLDivElement>(null);
  /** 焦点停到现在能停的那一行，一行都没有时停在整块上 */
  const landing = () => tabStopIn(box.current) ?? box.current;
  // “清空筛选”“重试”点完就没了，换上来的是列表
  const keep = useFocusKeep(box, landing);
  const here = useHere();

  const remove = (list: readonly DocumentItem[]) =>
    void confirm({
      danger: true,
      title: `永久删除${nameOf(list)}？`,
      message: "删除后不能恢复。",
      primary: {
        label: "永久删除",
        onClick: async () => {
          const reason = await inbox.remove(list);
          if (!reason) toast.success(`已删除${nameOf(list)}`);
          // 等结果时去了别的页面，写着原因的确认框也跟着没了
          else if (!here.current) toast.error(`没有删除${nameOf(list)}：${reason}`);
          return reason;
        },
      },
      // 选中的几行没了，工具栏也换回来了：停到接上来的那一行
      focusAfterClose: landing,
    });

  /** 能对这几份做什么。菜单栏、右键菜单和行尾的“更多”都从这里来 */
  const actionsOf = (list: readonly DocumentItem[]): Actions => {
    const [first] = list;
    if (!first) return {};
    return {
      open: { run: () => onOpen(first), disabled: list.length > 1 },
      "open-window": onMore,
      rename: { run: () => inbox.setRenaming(first.id), disabled: list.length > 1 },
      duplicate: () => inbox.duplicate(list),
      move: onMore,
      export: onMore,
      info: onMore,
      delete: () => remove(list),
    };
  };
  useCommands({
    ...actionsOf(chosen),
    "select-all": { run: inbox.selectAll, disabled: rows.length === 0 },
  });
  usePaletteEntries(chosen.length ? shareEntries(onMore, offline) : []);

  // 焦点不在表格里也能取消。正在写字、开着菜单和对话框时不接
  useShortcut("escape", () => setSelected(new Set()), { disabled: chosen.length < 2 });

  const menu = (list: readonly DocumentItem[]) => (
    <DocumentMenu actions={actionsOf(list)} offline={offline} onShare={onMore} />
  );

  const upload = async (files: readonly File[]) => {
    if (!onUpload) return;
    const what = files.length === 1 ? `“${files[0]?.name}”` : ` ${files.length} 个文件`;
    const progress = toast.loading(`正在添加${what}`);
    const reason = await attempt(() => onUpload(files));
    // 等的时候去了别的页面，原来那一条可能跟着没了，在现在的窗口里另说一条
    if (!here.current) progress.close();
    const tell = here.current ? progress : toast;
    if (reason) tell.error(`没有添加${what}：${reason}`);
    else tell.success(`已添加${what}`);
  };

  const show = (next: View) => {
    // 改名框跟着这一种样子走，换了以后不再打开
    if (next !== view) inbox.setRenaming(null);
    setView(next);
  };

  const title = query ? "搜索结果" : name;
  const toolbar =
    chosen.length > 1 ? (
      <SelectionToolbar
        title={title}
        count={chosen.length}
        onClear={() => setSelected(new Set())}
        tools={[
          { key: "move", icon: FolderInput, label: "移动", onSelect: onMore },
          {
            key: "duplicate",
            icon: Copy,
            label: "创建副本",
            shortcut: "mod+d",
            onSelect: () => inbox.duplicate(chosen),
          },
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
        title={title}
        badge={ready ? rows.length : undefined}
        tools={[
          {
            key: "filter",
            icon: ListFilter,
            label: "筛选",
            selected: filtering || undefined,
            menu: <FilterMenu filter={filter} onFilterChange={setFilter} owners={inbox.owners} />,
          },
          {
            key: "sort",
            icon: ArrowUpDown,
            label: "排序",
            menu: <SortMenu sort={sort} onSortChange={setSort} />,
          },
          {
            key: "list",
            icon: List,
            label: "列表",
            selected: view === "list",
            onSelect: () => show("list"),
          },
          {
            key: "grid",
            icon: LayoutGrid,
            label: "宫格",
            selected: view === "grid",
            onSelect: () => show("grid"),
          },
        ]}
        actions={
          <Button size="lg" icon={Plus} {...create}>
            新建
          </Button>
        }
      />
    );

  /** 一份都没有时，整块换成说明 */
  const blank = failed ? (
    <LoadError {...failed} />
  ) : loading || rows.length > 0 ? null : filtering || query ? (
    <NoResult
      query={query}
      filtering={filtering}
      onClearFilter={() => setFilter(NO_FILTER)}
      onClearQuery={onClearQuery}
      className="my-auto shrink-0"
    />
  ) : (
    <PageState
      icon={InboxIcon}
      title="还没有内容"
      message={`“${title}”里的文档会放在这里。新建一个，或者把文件拖进来。`}
      actions={
        <Button icon={Plus} {...create}>
          新建文档
        </Button>
      }
      className="my-auto shrink-0"
    />
  );

  const lockedReason = (item: DocumentItem) => isLocked(item) && "还没有下载，联网后才能打开";
  const shared = { inbox, label: title, lockedReason, onOpen, onRemove: remove };
  const content =
    view === "list" ? (
      <InboxTable
        {...shared}
        now={now}
        loading={loading}
        widths={widths}
        onWidthsChange={setWidths}
        menu={menu}
      />
    ) : loading ? (
      <InboxGridSkeleton />
    ) : (
      <InboxGrid {...shared} />
    );

  /** 状态栏没画出来时，要处理的事换成横幅，不然没有地方点 */
  const pending = ready && sync.onSelect && (blank || !statusBar.shown) && (
    <Banner
      tone="warning"
      title={sync.label}
      actions={
        <Button variant="ghost" size="sm" onClick={sync.onSelect}>
          处理
        </Button>
      }
    />
  );

  return (
    <ContentColumn
      toolbar={toolbar}
      banner={banner || pending}
      status={
        ready &&
        !blank && (
          <StatusBar
            trailing={
              <StatusBarItem icon={sync.icon} title={sync.title} onClick={sync.onSelect} live>
                {sync.label}
              </StatusBarItem>
            }
          >
            <StatusBarItem>{rows.length} 项</StatusBarItem>
            {chosen.length > 0 && <StatusBarItem>已选 {chosen.length} 项</StatusBarItem>}
          </StatusBar>
        )
      }
    >
      <ContextMenu
        menu={() =>
          chosen.length ? (
            menu(chosen)
          ) : (
            <CommandItems icons groups={[["new", "new-folder"], ["select-all"]]} />
          )
        }
      >
        <div
          ref={box}
          tabIndex={-1}
          {...keep}
          className="relative flex min-h-0 flex-1 flex-col outline-none"
        >
          {blank ? (
            <div
              // 和点列表的空白处一样，取消选中
              onMouseDown={({ target, button }) => {
                if (button === 0 && !(target as Element).closest("button")) setSelected(new Set());
              }}
              className="flex min-h-0 flex-1 flex-col overflow-y-auto p-6"
            >
              {blank}
            </div>
          ) : (
            content
          )}
          <DropCover
            title={`松开，添加到“${name}”`}
            disabled={!onUpload || !ready}
            onSelect={(files) => void upload(files)}
            onReject={(_, { title: what, reason }) => toast.error(`${what}：${reason}`)}
          />
        </div>
      </ContextMenu>
    </ContentColumn>
  );
}
