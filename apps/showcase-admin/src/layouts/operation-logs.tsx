import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { rangePresets } from "@/components/ui/date";
import { DateField } from "@/components/ui/date-field";
import { EmptyState } from "@/components/ui/empty-state";
import { useFocusKeep } from "@/components/ui/focus-return";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchField } from "@/components/ui/search-field";
import { SelectField } from "@/components/ui/select-field";
import { Table, type TableColumn } from "@/components/ui/table";
import { ActionsCell, DateCell, PersonCell } from "@/components/ui/table-cells";
import { TableToolbar } from "@/components/ui/table-toolbar";
import { Tag } from "@/components/ui/tag";
import { neighbours, pageAt } from "./content-filter";
import { ExportDialog, type ExportField, type ExportRequest } from "./export-dialog";
import { LOG_TONES, LogDrawer, LogResult } from "./log-drawer";
import {
  ANY_LOG,
  LOG_ACTIONS,
  type LogEntry,
  type LogFilter,
  matchesLog,
  sourceOf,
} from "./logs.ts";
import { usePaged } from "./use-paged";

const FIELDS: readonly ExportField[] = [
  { key: "time", label: "时间" },
  { key: "by", label: "操作人" },
  { key: "action", label: "动作" },
  { key: "target", label: "对象" },
  { key: "source", label: "来源" },
  { key: "result", label: "结果" },
  { key: "id", label: "编号" },
];

const optionsOf = (names: readonly string[]) => [
  { value: ANY_LOG, label: "全部" },
  ...names.map((name) => ({ value: name, label: name })),
];

/** 操作日志：谁、什么时候、对什么做了什么。只能看和导出，默认看最近 7 天 */
export function OperationLogs({
  logs,
  people,
  today,
  onExport,
}: {
  /** 从新到旧 */
  logs: readonly LogEntry[];
  /** 能按谁筛选 */
  people: readonly string[];
  /** 今天，写成 2026-12-23 */
  today: string;
  /** rows 是选的那个范围里的 */
  onExport: (request: ExportRequest, rows: readonly LogEntry[]) => Promise<string | undefined>;
}) {
  const presets = useMemo(() => rangePresets(today), [today]);
  const start: LogFilter = {
    keyword: "",
    by: ANY_LOG,
    action: ANY_LOG,
    days: presets.find(({ label }) => label === "近 7 天")?.range ?? null,
  };
  const [filter, setFilter] = useState(start);
  const [typed, setTyped] = useState("");
  /** 重置日期时换一个 key，写到一半的字也清掉 */
  const [cleared, setCleared] = useState(0);
  const [viewing, setViewing] = useState<string>();
  const [open, setOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const table = useRef<HTMLTableElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const keepFocus = useFocusKeep(body, () => table.current);

  const found = useMemo(() => logs.filter((entry) => matchesLog(entry, filter)), [logs, filter]);
  const { shown, page, pageSize, setPage, setPageSize, scrollKey } = usePaged(
    found,
    JSON.stringify(filter),
  );
  const change = (patch: Partial<LogFilter>) => setFilter((before) => ({ ...before, ...patch }));
  const reset = () => {
    setTyped("");
    setCleared((before) => before + 1);
    setFilter(start);
  };

  const { index, previous, next } = neighbours(found, viewing ?? "");
  const move = (entry: LogEntry) => {
    setViewing(entry.id);
    // 翻到了别的页，表格跟着翻，关掉抽屉就看得到它
    setPage(pageAt(found.indexOf(entry), pageSize));
  };

  const columns: readonly TableColumn<LogEntry>[] = [
    { key: "time", title: "时间", width: 188, render: ({ time }) => <DateCell>{time}</DateCell> },
    { key: "by", title: "操作人", width: 128, render: ({ by }) => <PersonCell name={by} /> },
    {
      key: "action",
      title: "动作",
      width: 96,
      render: ({ action }) => (
        <Tag size="sm" tone={LOG_TONES[action]}>
          {action}
        </Tag>
      ),
    },
    { key: "target", title: "对象", render: ({ target }) => target },
    { key: "source", title: "来源", width: 192, render: sourceOf },
    { key: "result", title: "结果", width: 104, render: (entry) => <LogResult entry={entry} /> },
    {
      key: "actions",
      title: "操作",
      width: 100,
      render: ({ id, time, by, action }) => (
        <ActionsCell>
          <Button
            variant="ghost"
            size="sm"
            flush
            aria-label={`${by}${action}的详情，${time}`}
            data-log={id}
            onClick={() => {
              setViewing(id);
              setOpen(true);
            }}
          >
            详情
          </Button>
        </ActionsCell>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        type="list"
        title="操作日志"
        actions={
          <Button variant="outline" disabled={logs.length === 0} onClick={() => setExporting(true)}>
            导出
          </Button>
        }
      />
      <TableToolbar>
        <SearchField
          placeholder="搜索对象或编号"
          value={typed}
          onValueChange={setTyped}
          onSearch={(keyword) => change({ keyword })}
          className="w-60"
        />
        <SelectField
          prefix="操作人"
          options={optionsOf(people)}
          value={filter.by}
          onValueChange={(by) => change({ by })}
          className="w-38"
        />
        <SelectField
          prefix="动作"
          options={optionsOf(LOG_ACTIONS)}
          value={filter.action}
          onValueChange={(action) => change({ action })}
          className="w-34"
        />
        <DateField
          key={cleared}
          type="range"
          aria-label="日期"
          value={filter.days}
          onValueChange={(days) => change({ days })}
          presets={presets}
          max={today}
          clearable
          className="w-63"
        />
      </TableToolbar>
      <div ref={body} {...keepFocus} className="flex min-h-0 flex-1 flex-col">
        <Table
          ref={table}
          label="操作日志"
          columns={columns}
          rows={shown}
          rowKey={({ id }) => id}
          rowState={({ id }) => (open && id === viewing ? "current" : "default")}
          scrollKey={scrollKey}
          empty={
            found.length > 0 ? undefined : (
              <EmptyState
                type="noresult"
                title="没有符合条件的日志"
                description="换个条件，或者恢复成最近 7 天再看。"
                action={
                  <Button variant="outline" onClick={reset}>
                    恢复默认条件
                  </Button>
                }
              />
            )
          }
          className="flex-1"
        />
      </div>
      {found.length > 0 && (
        <div className="relative shrink-0 border-t border-ui-border-default px-6 py-3">
          <Pagination
            page={page}
            onPageChange={setPage}
            total={found.length}
            pageSize={pageSize}
            onPageSizeChange={setPageSize}
          />
        </div>
      )}
      <LogDrawer
        open={open}
        entry={found[index]}
        position={`第 ${(index + 1).toLocaleString("en-US")} 条，共 ${found.length.toLocaleString("en-US")} 条`}
        onClose={() => setOpen(false)}
        onPrevious={previous && (() => move(previous))}
        onNext={next && (() => move(next))}
        // 翻过几条的，回到最后看的那一条的按钮上
        focusAfterClose={() =>
          table.current?.querySelector<HTMLElement>(`[data-log="${viewing}"]`) ?? table.current
        }
      />
      <ExportDialog
        open={exporting}
        onOpenChange={setExporting}
        selected={0}
        found={found.length}
        total={logs.length}
        shown={FIELDS.map(({ key }) => key)}
        fields={FIELDS}
        onExport={(request) => onExport(request, request.range === "found" ? found : logs)}
      />
    </>
  );
}
