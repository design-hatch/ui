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
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ContextMenu } from "@/components/ui/context-menu";
import { confirm } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBar, StatusBarItem } from "@/components/ui/status-bar";
import { toast } from "@/components/ui/toast";
import { SelectionToolbar, Toolbar } from "@/components/ui/toolbar";
import { type Actions, CommandItems, useCommandList, useCommands } from "./commands";
import { ContentColumn } from "./content-column";
import { type DocumentItem, hasFilter, NO_FILTER } from "./documents";
import { DocumentMenu, FilterMenu, SortMenu } from "./inbox-menus";
import { InboxTable } from "./inbox-table";
import { useInbox } from "./use-inbox";

export type InboxProps = {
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
  /** 去服务器删掉，没成功时返回原因 */
  onRemove: (list: readonly DocumentItem[]) => Promise<string | undefined>;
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
  onRemove,
  onMore,
}: InboxProps) {
  const inbox = useInbox({ documents, selected, query, now });
  const { rows, chosen, filter, setFilter, sort, setSort, setSelected } = inbox;
  const { run } = useCommandList();
  const filtering = hasFilter({ ...filter, query: "" });

  const remove = async (list: readonly DocumentItem[]) => {
    const agreed = await confirm({
      danger: true,
      title: `永久删除${nameOf(list)}？`,
      description: "删除后不能恢复。",
      primary: { label: "永久删除", onClick: () => onRemove(list) },
    });
    if (!agreed) return;
    inbox.remove(list);
    toast.success(`已删除${nameOf(list)}`);
  };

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
      delete: () => void remove(list),
    };
  };
  useCommands({ ...actionsOf(chosen), "select-all": inbox.selectAll });

  const menu = (list: readonly DocumentItem[]) => (
    <DocumentMenu actions={actionsOf(list)} onShare={onMore} />
  );

  const toolbar =
    chosen.length > 1 ? (
      <SelectionToolbar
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
          <Button variant="danger" size="lg" icon={Trash2} onClick={() => void remove(chosen)}>
            删除
          </Button>
        }
      />
    ) : (
      <Toolbar
        title={query ? "搜索结果" : "收件箱"}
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
          <Button size="lg" icon={Plus} onClick={() => run("new")}>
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
        <div className="flex min-h-0 flex-1 flex-col">
          <InboxTable
            inbox={inbox}
            now={now}
            loading={loading}
            onOpen={onOpen}
            onRemove={(list) => void remove(list)}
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
