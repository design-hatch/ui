import { type ReactNode, type RefObject, useId, useRef } from "react";
import { Button } from "@/components/ui/button";
import { DateField } from "@/components/ui/date-field";
import { Drawer } from "@/components/ui/drawer";
import { FormItem } from "@/components/ui/form-item";
import { cx } from "@/components/ui/lib";
import { MultiSelect } from "@/components/ui/multi-select";
import { NumberField } from "@/components/ui/number-field";
import { StatusIcon } from "@/components/ui/status-icon";
import type { ContentFields } from "./filter-fields";
import {
  type ContentFilter,
  type Ends,
  type EndsField,
  endsOf,
  isReversed,
  NO_FILTER,
  pickedOf,
  rulesElsewhere,
  withEnds,
  withPicked,
} from "./content-filter";

/** 设计稿里手机上的状态按这个顺序排，常用的在前 */
const STATUSES = ["启用", "进行中", "待处理", "停用"];

/**
 * 手机的筛选页，占满整屏。改的和电脑上的条件是同一份：点“查看”才生效，关掉就当没改过。
 * 在电脑上加的、这里没有的条件列在最下面，照样算数，点“清空”才会一起去掉
 */
export function ContentPhoneFilter({
  open,
  onClose,
  draft,
  onDraftChange,
  onApply,
  count,
  fields,
  focusAfterClose,
}: {
  open: boolean;
  onClose: () => void;
  /** 正在改、还没生效的 */
  draft: ContentFilter;
  onDraftChange: (draft: ContentFilter) => void;
  onApply: () => void;
  /** 照现在的 draft 能筛出多少条 */
  count: number;
  fields: ContentFields;
  /** 关掉以后焦点放到哪里 */
  focusAfterClose: RefObject<HTMLElement | null>;
}) {
  const form = useRef<HTMLDivElement>(null);
  const picked = pickedOf(draft, "status");
  const amount = endsOf(draft, "amount");
  const updated = endsOf(draft, "updated");
  const wrongAmount = isReversed(amount);
  const others = [
    ...rulesElsewhere(draft, ["status", "department", "owner"]).map((rule) => {
      const { field, value } = fields.describe(rule);
      return `${field}：${value}`;
    }),
    ...(draft.any.length > 0
      ? [
          `任一满足：${draft.any
            .map(fields.describe)
            .map(({ field, value }) => `${field} ${value}`)
            .join("，或 ")}`,
        ]
      : []),
  ];
  const setEnds = (field: EndsField, ends: Ends) => onDraftChange(withEnds(draft, field, ends));
  const choose = (field: string, label: string, placeholder: string) => (
    <FormItem label={label}>
      <MultiSelect
        prefix=""
        size="lg"
        placeholder={placeholder}
        options={fields.basic.find(({ key }) => key === field)?.options ?? []}
        value={pickedOf(draft, field)}
        onValueChange={(values) => onDraftChange(withPicked(draft, field, values))}
      />
    </FormItem>
  );
  return (
    <Drawer
      open={open}
      onOpenChange={onClose}
      title="筛选"
      focusAfterClose={() => focusAfterClose.current}
      footer={
        <>
          <Button
            variant="outline"
            onClick={() => onDraftChange({ ...NO_FILTER, keyword: draft.keyword })}
          >
            清空
          </Button>
          <Button
            onClick={() => {
              // 写错的先改好
              const wrong = form.current?.querySelector<HTMLElement>("[aria-invalid=true]");
              if (wrong) wrong.focus();
              else onApply();
            }}
          >
            查看 {count.toLocaleString("en-US")} 条
          </Button>
        </>
      }
    >
      <div ref={form} className="flex flex-col gap-6">
        <span role="status" className="sr-only">
          能筛出 {count} 条
        </span>
        <Group label="状态" gap="gap-2">
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((status) => {
              const on = picked.includes(status);
              return (
                <Button
                  key={status}
                  size="lg"
                  variant={on ? "secondary" : "outline"}
                  aria-pressed={on}
                  className={on ? "inset-ring inset-ring-ui-brand-border" : "font-normal"}
                  onClick={() =>
                    onDraftChange(
                      withPicked(
                        draft,
                        "status",
                        STATUSES.filter((one) => (one === status ? !on : picked.includes(one))),
                      ),
                    )
                  }
                >
                  {status}
                </Button>
              );
            })}
          </div>
        </Group>
        {choose("department", "部门", "全部部门")}
        {choose("owner", "负责人", "全部成员")}
        <Group label="更新时间">
          <div className="flex flex-col gap-2">
            <DateField
              size="lg"
              aria-label="开始日期"
              placeholder="开始日期"
              max={(updated.to as string | null) ?? undefined}
              value={updated.from as string | null}
              onValueChange={(from) => setEnds("updated", { ...updated, from })}
              clearable
            />
            <DateField
              size="lg"
              aria-label="结束日期"
              placeholder="结束日期"
              min={(updated.from as string | null) ?? undefined}
              value={updated.to as string | null}
              onValueChange={(to) => setEnds("updated", { ...updated, to })}
              clearable
            />
          </div>
        </Group>
        <Group label="金额" error={wrongAmount ? "最小不能比最大还大" : undefined}>
          <div className="flex gap-4">
            {(
              [
                ["from", "最小"],
                ["to", "最大"],
              ] as const
            ).map(([end, name]) => (
              <NumberField
                key={end}
                type="unit"
                unit={null}
                size="lg"
                min={0}
                decimals={0}
                aria-label={`${name}金额`}
                placeholder={name}
                error={wrongAmount}
                value={amount[end] as number | null}
                onValueChange={(value) => setEnds("amount", { ...amount, [end]: value })}
                className="flex-1"
              />
            ))}
          </div>
        </Group>
        {others.length > 0 && (
          <Group label="其他条件">
            <ul className="flex flex-col gap-1 text-ui-sm text-ui-text-secondary">
              {others.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </Group>
        )}
      </div>
    </Drawer>
  );
}

/** 一个标题下面有几个控件的，表单项只包得住一个 */
function Group({
  label,
  gap = "gap-1.5",
  error,
  children,
}: {
  label: string;
  gap?: string;
  error?: string | undefined;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className={cx("flex flex-col", gap)}>
      <p id={id} className="text-ui-md font-medium text-ui-text-primary">
        {label}
      </p>
      {children}
      {error && (
        <p role="alert" className="flex gap-1 text-ui-xs text-ui-error-text">
          <StatusIcon tone="error" size={16} className="mt-px" />
          {error}
        </p>
      )}
    </div>
  );
}
