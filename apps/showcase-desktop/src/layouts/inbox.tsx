import {
  ArrowUpDown,
  CloudCheck,
  Copy,
  Download,
  FolderInput,
  LayoutGrid,
  List,
  ListFilter,
  Plus,
  Trash2,
} from "lucide-react";
import { type ReactNode, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ContextMenu } from "@/components/ui/context-menu";
import { confirm } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { tabStopIn } from "@/components/ui/focus-return";
import { StatusBar, StatusBarItem } from "@/components/ui/status-bar";
import { toast } from "@/components/ui/toast";
import { SelectionToolbar, Toolbar } from "@/components/ui/toolbar";
import { attempt } from "./attempt";
import { type Actions, CommandItems, useCommand, useCommands } from "./commands";
import { ContentColumn } from "./content-column";
import { type DocumentItem, hasFilter, NO_FILTER } from "./documents";
import { DocumentMenu, FilterMenu, SortMenu } from "./inbox-menus";
import { InboxTable } from "./inbox-table";
import { useHere } from "./use-here";
import { type InboxChanges, useInbox } from "./use-inbox";

export type InboxProps = InboxChanges & {
  documents: readonly DocumentItem[];
  /** 打开时选中哪几份，写它们的 id */
  selected?: readonly string[];
  /** 搜索框里写的。写了字以后标题是“搜索结果” */
  query?: string;
  onClearQuery?: () => void;
  now: string;
  /** 首次加载，画骨架。标题行和侧边栏这时照样能点 */
  loading?: boolean;
  /** 标题行下面的横幅 */
  banner?: ReactNode;
  onOpen: (item: DocumentItem) => void;
  /** 还没做的几样：分享、移动、导出、显示简介 */
  onMore: () => void;
};

const nameOf = (list: readonly DocumentItem[]) =>
  list.length === 1 ? `“${list[0]?.name}”` : ` ${list.length} 个文件`;

/** 收件箱：表格、筛选、排序和批量操作。选中 2 份起，标题行换成批量操作 */
export function Inbox({
  documents,
  selected,
  query = "",
  onClearQuery,
  now,
  loading = false,
  banner,
  onOpen,
  onRename,
  onAdd,
  onRemove,
  onMore,
}: InboxProps) {
  const inbox = useInbox({ documents, selected, query, now, onRename, onAdd });
  const { rows, chosen, filter, setFilter, sort, setSort, setSelected } = inbox;
  const create = useCommand("new");
  const filtering = hasFilter({ ...filter, query: "" });
  const box = useRef<HTMLDivElement>(null);
  const here = useHere();

  const remove = (list: readonly DocumentItem[]) =>
    void confirm({
      danger: true,
      title: `永久删除${nameOf(list)}？`,
      description: "删除后不能恢复。",
      primary: {
        label: "永久删除",
        onClick: async () => {
          const reason = await attempt(() => onRemove(list));
          if (!reason) toast.success(`已删除${nameOf(list)}`);
          // 等结果时去了别的页面，写着原因的确认框也跟着没了
          else if (!here.current) toast.error(`没有删除${nameOf(list)}：${reason}`);
          return reason;
        },
      },
      // 选中的几行没了，工具栏也换回来了：停到接上来的那一行
      focusAfterClose: () => tabStopIn(box.current),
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
      info: onMore,
      delete: () => remove(list),
    };
  };
  useCommands({ ...actionsOf(chosen), "select-all": inbox.selectAll });

  const menu = (list: readonly DocumentItem[]) => (
    <DocumentMenu actions={actionsOf(list)} onShare={onMore} />
  );

  const title = query ? "搜索结果" : "收件箱";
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
        action={
          <Button variant="danger" size="lg" icon={Trash2} onClick={() => remove(chosen)}>
            删除
          </Button>
        }
      />
    ) : (
      <Toolbar
        title={title}
        count={loading ? undefined : rows.length}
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
          { key: "list", icon: List, label: "列表", selected: true },
          { key: "grid", icon: LayoutGrid, label: "宫格", selected: false, onSelect: onMore },
        ]}
        action={
          <Button size="lg" icon={Plus} {...create}>
            新建
          </Button>
        }
      />
    );

  return (
    <ContentColumn
      toolbar={toolbar}
      banner={banner}
      status={
        <StatusBar
          end={
            <StatusBarItem icon={CloudCheck} live>
              已同步
            </StatusBarItem>
          }
        >
          {!loading && <StatusBarItem>{rows.length} 项</StatusBarItem>}
          {chosen.length > 0 && <StatusBarItem>已选 {chosen.length} 项</StatusBarItem>}
        </StatusBar>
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
        <div ref={box} className="flex min-h-0 flex-1 flex-col">
          <InboxTable
            inbox={inbox}
            now={now}
            loading={loading}
            onOpen={onOpen}
            onRemove={remove}
            menu={menu}
            empty={
              query || filtering ? (
                <EmptyState
                  type="no-result"
                  announce
                  action={
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setFilter(NO_FILTER);
                        onClearQuery?.();
                      }}
                    >
                      清空条件
                    </Button>
                  }
                />
              ) : (
                <EmptyState />
              )
            }
          />
        </div>
      </ContextMenu>
    </ContentColumn>
  );
}
