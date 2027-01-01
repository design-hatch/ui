"use client";

import { Plus, Trash2 } from "lucide-react";
import { type KeyboardEvent, useId, useLayoutEffect, useRef, useState } from "react";
import { Button } from "../basic/button.tsx";
import {
  addRule,
  fieldOf,
  type FilterField,
  type FilterQuery,
  type FilterRule,
  filledRules,
  operatorOf,
} from "../common/filter-rules.ts";
import { changeField, changeOperator } from "../parts/change-rule.ts";
import { IconButton } from "../basic/icon-button.tsx";
import { isComposing, mergeClasses } from "../common/lib.ts";
import { SegmentedControl } from "../form/segmented-control.tsx";
import { SelectField } from "../form/select-field.tsx";

export {
  dateOperators,
  multiOperators,
  type NumberRange,
  numberOperators,
  selectOperators,
  textOperators,
} from "../parts/filter-operators.tsx";
export {
  filledRules,
  type FilterField,
  type FilterInput,
  type FilterInputProps,
  type FilterOperator,
  type FilterQuery,
  type FilterRule,
} from "../common/filter-rules.ts";

export type FilterBuilderProps = {
  /** 能按哪些字段筛选，每个字段带着自己的关系符 */
  fields: readonly FilterField[];
  /** 正在改的条件，还没应用 */
  value: FilterQuery;
  onValueChange: (value: FilterQuery) => void;
  /** 只给填完的条件。在输入框里按回车也会触发。不传就没有底部，由外面的按钮用 filledRules 取 */
  onApply?: (query: FilterQuery) => void;
  /** 不传时，重置就是去掉所有条件 */
  onReset?: () => void;
  /** 传了就有“保存为视图”，也只给填完的条件 */
  onSaveView?: (query: FilterQuery) => void;
  /** 写在“匹配”那一行的左边，例如气泡里的“筛选”。对话框已经有标题，不用传 */
  title?: string;
  /** 一个条件都没有时 */
  emptyText?: string;
  addLabel?: string;
  saveLabel?: string;
  resetLabel?: string;
  applyLabel?: string;
  /** 只用来排布。宽 648，放不下时跟着变窄，每个条件排成两行 */
  className?: string;
};

const MATCHES = [
  { value: "all", label: "全部满足" },
  { value: "any", label: "任一满足" },
] as const;
const JOINS = [
  { value: "all", label: "并且" },
  { value: "any", label: "或者" },
] as const;

/**
 * 高级筛选面板 FilterBuilder：几个条件一起筛选，可以要求全部满足，也可以满足一个就行。
 * 没有填完的条件不生效，也不拦住别的。放进气泡卡片（width="auto"）或对话框里用
 */
export function FilterBuilder({
  fields,
  value,
  onValueChange,
  onApply,
  onReset,
  onSaveView,
  title,
  emptyText = "还没有条件",
  addLabel = "添加条件",
  saveLabel = "保存为视图",
  resetLabel = "重置",
  applyLabel = "应用",
  className,
}: FilterBuilderProps) {
  const { match, rules } = value;
  const titleId = useId();
  const setMatch = (next: FilterQuery["match"]) => onValueChange({ match: next, rules });
  const setRule = (next: FilterRule) =>
    onValueChange({ match, rules: rules.map((rule) => (rule.id === next.id ? next : rule)) });

  const [resets, setResets] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  /** 加完、删完一共 count 条以后，焦点去第几行的哪里 */
  const goTo = useRef<{
    count: number;
    row: number;
    part: "[role=combobox]" | "[data-remove]";
  }>(undefined);
  useLayoutEffect(() => {
    const target = goTo.current;
    if (!target) return;
    goTo.current = undefined;
    // 外面没接受，例如限制了最多几条。这次是别的改动，焦点不动
    if (rules.length !== target.count) return;
    const rows = box.current?.querySelectorAll("[data-rule]") ?? [];
    const row = rows[Math.min(target.row, rows.length - 1)];
    const next =
      row?.querySelector<HTMLElement>(`:scope > [data-main] ${target.part}`) ??
      box.current?.querySelector<HTMLElement>("[data-add]");
    next?.focus();
  }, [rules]);

  const filled = filledRules(fields, value);
  // 数字框按回车时先把写的改成范围里的，应用的要是改完的
  const latest = useRef(filled);
  useLayoutEffect(() => {
    latest.current = filled;
  });
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const { target } = event;
    if (event.key !== "Enter" || event.defaultPrevented || isComposing(event)) return;
    // 下拉面板里的搜索框不算
    if (!(target instanceof HTMLInputElement) || !event.currentTarget.contains(target)) return;
    // 放在表单里时，回车不能把表单提交了
    event.preventDefault();
    onApply?.(latest.current);
  };

  return (
    <div
      ref={box}
      role="group"
      aria-label={title === undefined ? "筛选" : undefined}
      aria-labelledby={title === undefined ? undefined : titleId}
      onKeyDown={onKeyDown}
      className={mergeClasses("@container flex w-162 max-w-full flex-col gap-4", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        {title !== undefined && (
          <h2 id={titleId} className="text-ui-lg font-ui-semibold text-ui-text-primary">
            {title}
          </h2>
        )}
        <div className="flex items-center gap-2">
          <span className="text-ui-sm text-ui-text-secondary">匹配</span>
          <SegmentedControl
            aria-label="匹配方式"
            options={MATCHES}
            value={match}
            onValueChange={setMatch}
          />
        </div>
      </div>
      {rules.length === 0 ? (
        <p className="text-ui-sm text-ui-text-secondary">{emptyText}</p>
      ) : (
        <div className="flex flex-col gap-4 @xl:gap-2">
          {rules.map((rule, index) => {
            const field = fieldOf(fields, rule);
            const input = operatorOf(fields, rule)?.input;
            return (
              <div
                key={rule.id}
                data-rule=""
                role="group"
                aria-label={`条件 ${index + 1}`}
                // 窄的时候排成两行，第二行是值和删除
                className="grid grid-cols-[--spacing(18)_1fr_1fr] items-center gap-2 @xl:grid-cols-[--spacing(18)_--spacing(34)_--spacing(26)_1fr]"
              >
                {index === 0 ? (
                  <span className="text-ui-sm text-ui-text-secondary">当</span>
                ) : (
                  <SelectField
                    aria-label="和前面条件的关系"
                    // 一栏只有 72 宽，放得下“并且”和箭头
                    classNames={{ box: "px-2" }}
                    options={JOINS}
                    value={match}
                    onValueChange={setMatch}
                  />
                )}
                <div data-main="" className="contents">
                  <SelectField
                    aria-label="字段"
                    placeholder="选择字段"
                    options={fields.map(({ key, label }) => ({ value: key, label }))}
                    value={field?.key ?? null}
                    onValueChange={(next) => setRule(changeField(fields, rule, next))}
                  />
                  <SelectField
                    aria-label="关系符"
                    placeholder="关系"
                    disabled={!field}
                    options={(field?.operators ?? []).map(({ key, label }) => ({
                      value: key,
                      label,
                    }))}
                    value={rule.operator || null}
                    onValueChange={(next) => setRule(changeOperator(fields, rule, next))}
                  />
                  <div className="col-span-full flex items-center gap-2 @xl:col-span-1">
                    {/* 换了控件、点了重置就重新来，不留着写到一半的字 */}
                    <div key={`${resets} ${rule.field} ${input?.kind}`} className="min-w-0 flex-1">
                      {input?.render({
                        value: rule.value,
                        onValueChange: (next) => setRule({ ...rule, value: next }),
                        "aria-label": `${field?.label}的值`,
                      })}
                    </div>
                    <IconButton
                      data-remove=""
                      size="sm"
                      icon={Trash2}
                      label={`删除条件 ${index + 1}`}
                      onClick={() => {
                        goTo.current = {
                          count: rules.length - 1,
                          row: index,
                          part: "[data-remove]",
                        };
                        onValueChange({ match, rules: rules.filter(({ id }) => id !== rule.id) });
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <div>
        <Button
          data-add=""
          variant="ghost"
          size="sm"
          icon={Plus}
          disabled={fields.length === 0}
          onClick={() => {
            goTo.current = {
              count: rules.length + 1,
              row: rules.length,
              part: "[role=combobox]",
            };
            onValueChange({ match, rules: addRule(fields, rules) });
          }}
        >
          {addLabel}
        </Button>
      </div>
      {onApply && (
        <>
          <div className="h-px shrink-0 bg-ui-border-default forced-colors:bg-[CanvasText]" />
          <div className="flex flex-wrap items-center justify-between gap-2">
            {onSaveView && (
              <Button
                variant="ghost"
                disabled={filled.rules.length === 0}
                onClick={() => onSaveView(filled)}
              >
                {saveLabel}
              </Button>
            )}
            <div className="ml-auto flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setResets(resets + 1);
                  if (onReset) onReset();
                  else onValueChange({ match: "all", rules: [] });
                }}
              >
                {resetLabel}
              </Button>
              <Button onClick={() => onApply(filled)}>{applyLabel}</Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
