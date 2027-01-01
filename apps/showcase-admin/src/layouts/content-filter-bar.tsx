import { ListFilter } from "lucide-react";
import { type ReactNode, type RefObject, useRef, useState } from "react";
import { Button } from "@ui/admin/button";
import { Checkbox } from "@ui/admin/checkbox";
import type { DateRange } from "@ui/admin/date";
import { DatePanel } from "@ui/admin/date-panel";
import { FilterBar, type FilterCondition } from "@ui/admin/filter-bar";
import { useFocusKeep } from "@ui/base-web/focus-return";
import { type ContentFields, isBasic } from "./filter-fields";
import {
  type ContentFilter,
  NO_FILTER,
  pickedOf,
  rangeOf,
  withoutRule,
  withPicked,
  withRange,
} from "./content-filter";

/** “任一满足”的一组合起来是一条，它的 key */
const GROUP = "any";
/** “添加条件”里的最后一项 */
const MORE = "more";

/**
 * 已经生效的条件，在工具带里另起一行，一条都没有时不显示。
 * 点开能直接改的是选择框写得出来的几种，别的打开“更多筛选”去改
 */
export function ContentFilterBar({
  filter,
  onChange,
  fields,
  onOpenPanel,
  focusWhenEmpty,
  phone = false,
}: {
  filter: ContentFilter;
  onChange: (change: (filter: ContentFilter) => ContentFilter) => void;
  fields: ContentFields;
  onOpenPanel: () => void;
  /** 条件都去掉以后焦点放到哪里 */
  focusWhenEmpty: RefObject<HTMLElement | null>;
  /** 手机上排成一行左右滑，点哪一条都去筛选页里改，添加和清空也在那里 */
  phone?: boolean;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  /** 刚添加、还没选值的字段。不生效，只等着选 */
  const [added, setAdded] = useState<string | null>(null);
  /** 收起正在改的那一条。加了却没选值的不留着 */
  const finish = () => {
    setEditing(null);
    setAdded(null);
  };

  const box = useRef<HTMLDivElement>(null);
  // 没选值的那一条收起时跟着消失，焦点回到“添加条件”。最后一条也没了，整行都收起来
  const keepFocus = useFocusKeep(
    box,
    () => box.current?.querySelector<HTMLElement>("[data-add]") ?? focusWhenEmpty.current,
  );

  const editorOf = (key: string): ReactNode => {
    const field = fields.basic.find((one) => one.key === key);
    if (field?.options)
      return (
        <PickList
          options={field.options}
          value={pickedOf(filter, key)}
          onConfirm={(values) => {
            onChange((before) => withPicked(before, key, values));
            finish();
          }}
        />
      );
    return (
      <DatePanel
        type="range"
        months={1}
        presets={fields.ranges}
        value={rangeOf(filter, key)}
        onValueChange={(range: DateRange) => {
          onChange((before) => withRange(before, key, range));
          finish();
        }}
        onCancel={finish}
      />
    );
  };

  const { rules, any } = filter;
  const conditions: FilterCondition[] = rules.map((rule) => {
    // 同一个字段写了两条时，选择框管的是第一条
    const own = isBasic(rule) && rules.find(isSame(rule)) === rule;
    return {
      key: own ? rule.field : rule.id,
      ...fields.describe(rule),
      editor: own && !phone ? editorOf(rule.field) : IN_PANEL,
    };
  });
  if (any.length > 0)
    conditions.push({
      key: GROUP,
      field: "任一满足",
      value: any
        .map(fields.describe)
        .map(({ field, value }) => `${field} ${value}`)
        .join("，或 "),
      editor: IN_PANEL,
    });
  const used = new Set(conditions.map(({ key }) => key));
  const waiting = phone
    ? undefined
    : fields.basic.find(({ key }) => key === added && !used.has(key));
  if (waiting)
    conditions.push({
      key: waiting.key,
      field: waiting.label,
      value: "",
      editor: editorOf(waiting.key),
    });

  const empty = conditions.length === 0;
  return (
    // 收起时只是藏起来，去掉最后一条以后还要靠它安排焦点
    <div ref={box} {...keepFocus} className={empty ? "hidden" : "w-full min-w-0 max-md:pt-1"}>
      <FilterBar
        // 滑到屏幕边上才看不见
        className={phone ? "-mx-4 flex-nowrap overflow-x-auto px-4 [scrollbar-width:none]" : ""}
        conditions={conditions}
        onRemove={(key) => {
          setAdded(null);
          if (key === waiting?.key) return;
          onChange((before) => {
            if (key === GROUP) return { ...before, any: [] };
            const rule = before.rules.find(
              (one) => one.id === key || (isBasic(one) && one.field === key),
            );
            return rule ? withoutRule(before, rule.id) : before;
          });
        }}
        onClear={
          phone
            ? undefined
            : () => {
                setAdded(null);
                onChange(({ keyword }) => ({ ...NO_FILTER, keyword }));
              }
        }
        fields={
          empty || phone
            ? undefined
            : [
                ...fields.basic
                  .filter(({ key }) => !used.has(key) && key !== waiting?.key)
                  .map(({ key, label }) => ({ key, label })),
                { key: MORE, label: "更多条件", icon: ListFilter },
              ]
        }
        onAdd={(key) => {
          if (key === MORE) return onOpenPanel();
          setAdded(key);
          setEditing(key);
        }}
        editing={editing}
        onEditingChange={(key) => {
          const condition = conditions.find((one) => one.key === key);
          if (condition?.editor === IN_PANEL) onOpenPanel();
          else if (key === null) finish();
          else setEditing(key);
        }}
        focusWhenEmpty={focusWhenEmpty}
      />
    </div>
  );
}

/** 点了不在这里改，去“更多筛选”里改 */
const IN_PANEL = <></>;

const isSame =
  ({ field, operator }: { field: string; operator: string }) =>
  (other: { field: string; operator: string }) =>
    other.field === field && other.operator === operator;

/** 勾选几个，点“确定”才生效 */
function PickList({
  options,
  value,
  onConfirm,
}: {
  options: readonly { value: string; label: string }[];
  value: readonly string[];
  onConfirm: (values: string[]) => void;
}) {
  const [draft, setDraft] = useState(value);
  const done = useRef<HTMLButtonElement>(null);
  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-2 p-1">
        {options.map((option) => (
          <Checkbox
            key={option.value}
            checked={draft.includes(option.value)}
            onCheckedChange={(checked) =>
              setDraft(
                checked ? [...draft, option.value] : draft.filter((one) => one !== option.value),
              )
            }
          >
            {option.label}
          </Checkbox>
        ))}
      </div>
      <div className="flex items-center justify-between gap-2 pt-2 pr-1 pb-1 pl-2">
        <span role="status" className="text-ui-xs text-ui-text-secondary">
          已选 {draft.length} 项
        </span>
        <span className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            disabled={draft.length === 0}
            onClick={() => {
              // 清空以后它就不能点了，焦点移到“确定”上
              done.current?.focus();
              setDraft([]);
            }}
          >
            清空
          </Button>
          <Button ref={done} size="sm" onClick={() => onConfirm([...draft])}>
            确定
          </Button>
        </span>
      </div>
    </div>
  );
}
