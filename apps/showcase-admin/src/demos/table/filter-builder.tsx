import { Filter } from "lucide-react";
import { useState } from "react";
import { Button } from "@ui/admin/button";
import { Dialog } from "@ui/admin/dialog";
import {
  dateOperators,
  filledRules,
  FilterBuilder,
  type FilterField,
  type FilterQuery,
  multiOperators,
  numberOperators,
  selectOperators,
  textOperators,
} from "@ui/admin/filter-builder";
import { Popover } from "@ui/admin/popover";
import { DEPARTMENTS } from "../../samples/content";
import { Row } from "../../row";

const asOptions = (labels: readonly string[]) => labels.map((label) => ({ value: label, label }));

const FIELDS: FilterField[] = [
  { key: "name", label: "名称", operators: textOperators({ required: true }) },
  {
    key: "department",
    label: "部门",
    operators: multiOperators({ options: asOptions(DEPARTMENTS) }),
  },
  {
    key: "status",
    label: "状态",
    operators: selectOperators({
      options: asOptions(["启用", "进行中", "待处理", "停用"]),
      required: true,
    }),
  },
  { key: "amount", label: "数量", operators: numberOperators({ min: 0 }) },
  { key: "created", label: "创建时间", operators: dateOperators({ required: true }) },
  { key: "note", label: "备注", operators: textOperators() },
];

const START: FilterQuery = {
  match: "all",
  rules: [
    { id: "1", field: "department", operator: "in", value: DEPARTMENTS.slice(0, 2) },
    { id: "2", field: "created", operator: "before", value: "2026-12-23" },
    { id: "3", field: "name", operator: "contains", value: null },
  ],
};

/** 用一行字写出生效的条件 */
const write = ({ match, rules }: FilterQuery) =>
  rules
    .map(({ field, operator, value }) => {
      const item = FIELDS.find(({ key }) => key === field);
      const word = item?.operators.find(({ key }) => key === operator)?.label;
      return `${item?.label}${word}${value === null ? "" : JSON.stringify(value)}`;
    })
    .join(match === "all" ? " 并且 " : " 或者 ") || "没有条件";

export function FilterBuilderDemo() {
  const [draft, setDraft] = useState(START);
  const [applied, setApplied] = useState(filledRules(FIELDS, START));
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const result = (
    <p className="w-full text-ui-sm break-all text-ui-text-secondary">
      已应用：{write(applied)}
      {saved && `；存成视图的：${saved}`}
    </p>
  );
  return (
    <>
      <Row label="平铺">
        <div className="max-w-full rounded-ui-lg bg-ui-bg-raised ground-ui-raised p-4 shadow-ui-lg">
          <FilterBuilder
            title="筛选"
            fields={FIELDS}
            value={draft}
            onValueChange={setDraft}
            onApply={setApplied}
            onSaveView={(query) => setSaved(write(query))}
          />
        </div>
        {result}
      </Row>
      <Row label="窄屏">
        <div className="w-85 max-w-full rounded-ui-lg bg-ui-bg-raised ground-ui-raised p-4 shadow-ui-lg">
          <FilterBuilder
            title="筛选"
            fields={FIELDS}
            value={draft}
            onValueChange={setDraft}
            onApply={setApplied}
            onSaveView={(query) => setSaved(write(query))}
          />
        </div>
      </Row>
      <Row label="气泡、对话框里">
        <Popover
          width="auto"
          align="start"
          aria-label="筛选"
          open={open}
          onOpenChange={setOpen}
          trigger={
            <Button variant="outline" icon={Filter}>
              筛选 {applied.rules.length || ""}
            </Button>
          }
        >
          <FilterBuilder
            title="筛选"
            fields={FIELDS}
            value={draft}
            onValueChange={setDraft}
            onApply={(query) => {
              setApplied(query);
              setOpen(false);
            }}
          />
        </Popover>
        <Button variant="outline" onClick={() => setDialog(true)}>
          选择范围
        </Button>
        <Dialog
          open={dialog}
          onOpenChange={setDialog}
          title="选择范围"
          size="lg"
          actions={
            <Button
              onClick={() => {
                setApplied(filledRules(FIELDS, draft));
                setDialog(false);
              }}
            >
              应用
            </Button>
          }
        >
          <FilterBuilder fields={FIELDS} value={draft} onValueChange={setDraft} />
        </Dialog>
      </Row>
    </>
  );
}
