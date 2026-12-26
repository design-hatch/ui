import { useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog } from "@/components/ui/dialog";
import { FormItem } from "@/components/ui/form-item";
import { Radio, RadioGroup } from "@/components/ui/radio";
import { toast } from "@/components/ui/toast";
import { attempt } from "./attempt";
import { useHere } from "./use-here";
import { useSubmit } from "./use-submit";

type Range = "selected" | "found" | "all";
type Format = "xlsx" | "csv";

/** 导出哪些、什么格式、哪几个字段 */
export type ExportRequest = {
  range: Range;
  format: Format;
  fields: readonly string[];
  /** 这个范围有多少条 */
  count: number;
};

export type ExportField = {
  key: string;
  label: string;
  /** 只有表格显示着这一列时才列出来 */
  rare?: boolean;
};

export type ExportDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 勾选了几条，没有勾选时是 0 */
  selected: number;
  /** 现在的筛选有几条 */
  found: number;
  /** 不管筛选，一共几条 */
  total: number;
  /** 表格现在显示着哪些列，值是列的 key。字段默认和它一致 */
  shown: readonly string[];
  /** 能导出哪些字段，默认是内容的 */
  fields?: readonly ExportField[];
  /** 没成功时返回原因 */
  onExport: (request: ExportRequest) => Promise<string | undefined>;
};

const FORMATS: readonly { value: Format; label: string }[] = [
  { value: "xlsx", label: "Excel（xlsx）" },
  { value: "csv", label: "CSV" },
];

const CONTENT_FIELDS: readonly ExportField[] = [
  { key: "name", label: "名称" },
  { key: "status", label: "状态" },
  { key: "owner", label: "负责人" },
  { key: "department", label: "部门" },
  { key: "amount", label: "金额" },
  { key: "updated", label: "更新时间" },
  { key: "created", label: "创建时间" },
  { key: "remark", label: "备注" },
  { key: "id", label: "编号", rare: true },
  { key: "kind", label: "类型", rare: true },
  { key: "quantity", label: "数量", rare: true },
  { key: "progress", label: "完成度", rare: true },
];

/** 一行放几个字段 */
const IN_ROW = 4;

const number = (value: number) => value.toLocaleString("en-US");

/** 导出：选范围、格式和字段。勾选了几条就默认导出这几条，字段默认和表格一致。每次打开都按现状重新来 */
export function ExportDialog({
  open,
  onOpenChange,
  selected,
  found,
  total,
  shown,
  fields: all = CONTENT_FIELDS,
  onExport,
}: ExportDialogProps) {
  const start = () => ({
    counts: { selected, found, all: total },
    fields: all.filter(({ key, rare }) => !rare || shown.includes(key)),
    range: (selected > 0 ? "selected" : found > 0 ? "found" : "all") as Range,
    format: "xlsx" as Format,
    picked: new Set(shown) as ReadonlySet<string>,
  });
  const [form, setForm] = useState(start);
  const [opened, setOpened] = useState(open);
  const here = useHere();
  const { status, failure, submit, reset } = useSubmit(async (request: ExportRequest) => {
    const reason = await attempt(() => onExport(request));
    if (reason && !here.current) toast.error(`没有导出：${reason}`);
    return reason;
  });
  if (opened !== open) {
    setOpened(open);
    if (open) {
      setForm(start());
      reset();
    }
  }

  const { counts, fields, range, format, picked } = form;
  const busy = status === "busy";
  const chosen = fields.filter(({ key }) => picked.has(key)).map(({ key }) => key);
  const send = async () => {
    if (chosen.length === 0) return;
    if (await submit({ range, format, fields: chosen, count: counts[range] })) onOpenChange(false);
  };

  const ranges = [
    ...(counts.selected > 0
      ? [{ value: "selected", label: `已选的 ${number(counts.selected)} 条` }]
      : []),
    { value: "found", label: `当前筛选结果，${number(counts.found)} 条`, disabled: !counts.found },
    { value: "all", label: `全部数据，${number(counts.all)} 条` },
  ];
  const rows = Array.from({ length: Math.ceil(fields.length / IN_ROW) }, (_, index) =>
    fields.slice(index * IN_ROW, (index + 1) * IN_ROW),
  );
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="导出"
      busy={busy}
      onSubmit={send}
      footer={
        <>
          <Button variant="outline" disabled={busy} onClick={() => onOpenChange(false)}>
            取消
          </Button>
          <Button type="submit" loading={busy} disabled={chosen.length === 0}>
            导出
          </Button>
        </>
      }
    >
      {failure && <Banner tone="error" title={`没有导出：${failure}`} />}
      <FormItem label="范围" required disabled={busy}>
        <RadioGroup
          value={range}
          onValueChange={(next) => setForm({ ...form, range: next })}
          className="gap-3"
        >
          {ranges.map(({ value, label, disabled }) => (
            <Radio key={value} value={value} disabled={disabled}>
              {label}
            </Radio>
          ))}
        </RadioGroup>
      </FormItem>
      <FormItem label="格式" required disabled={busy}>
        <RadioGroup
          layout="horizontal"
          value={format}
          onValueChange={(next) => setForm({ ...form, format: next })}
        >
          {FORMATS.map(({ value, label }) => (
            <Radio key={value} value={value}>
              {label}
            </Radio>
          ))}
        </RadioGroup>
      </FormItem>
      <FormItem
        label="字段"
        required
        disabled={busy}
        description="和当前列设置一致，可以再调整。"
        error={chosen.length === 0 ? "至少选一个字段才能导出" : undefined}
      >
        <div role="group" aria-label="字段" className="flex flex-col gap-3">
          {rows.map((row) => (
            <div key={row[0]?.key} className="flex flex-wrap gap-x-6 gap-y-3">
              {row.map(({ key, label }) => (
                <Checkbox
                  key={key}
                  checked={picked.has(key)}
                  onCheckedChange={(checked) => {
                    const next = new Set(picked);
                    if (checked) next.add(key);
                    else next.delete(key);
                    setForm({ ...form, picked: next });
                  }}
                >
                  {label}
                </Checkbox>
              ))}
            </div>
          ))}
        </div>
      </FormItem>
    </Dialog>
  );
}
