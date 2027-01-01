"use client";

import { Check, Minus } from "lucide-react";
import { type ReactNode, useState } from "react";
import { FoundPanel } from "../parts/found-panel.tsx";
import { cx } from "../common/lib.ts";
import { type PlanAction, PlanButton } from "../parts/plan-action.tsx";
import { SegmentedControl } from "../form/segmented-control.tsx";
import { SideScroller } from "../parts/side-scroller.tsx";

export type ComparePlan = {
  /** 方案的代号，values 里用它对应 */
  value: string;
  /** 手机上写在分段控件里，四档时每个最多三个字，再长会被省略 */
  name: string;
  /** 写好的价格，例如“¥36 / 人 / 月” */
  price?: ReactNode;
  action?: PlanAction;
  /** 推荐的一档，用浅底标出来，手机上先看它。最多一个 */
  featured?: boolean;
};

export type CompareGroup = {
  /** 这一组的主题，例如“用量” */
  name?: string;
  rows: readonly {
    name: ReactNode;
    /** 按方案的 value 写。true 是包含，false 是不包含；能写数量就不要只打勾，例如“50 人” */
    values: Readonly<Record<string, ReactNode>>;
  }[];
};

export type CompareTableProps = {
  /** 读屏念的表格名称 */
  label?: string;
  /** 两到四档，顺序和上面的价格卡一样 */
  plans: readonly ComparePlan[];
  groups: readonly CompareGroup[];
};

/**
 * 对比表 CompareTable：放在价格卡下面，给要细看的人。平板和桌面是完整的表格，
 * 手机上一次看一档，用分段控件切换；没显示的几档也在页面里，页内查找找到时会自动切过去
 */
export function CompareTable({ label = "方案对比", plans, groups }: CompareTableProps) {
  const filled = groups.filter(({ rows }) => rows.length > 0);
  // 没有要比的，不留一张空卡片
  if (plans.length === 0 || filled.length === 0) return null;
  return (
    <>
      <FullTable label={label} plans={plans} groups={filled} />
      <OneByOne label={label} plans={plans} groups={filled} />
    </>
  );
}

const line = "border-t border-ui-border-subtle";
/** 不画线的也留着那 1，文字才和旁边的对齐 */
const noLine = "border-t border-transparent";
/** 推荐的那一列。高对比度下没有底色，两边画线框起来 */
const raised = "bg-ui-brand-subtle forced-colors:border-x";

function FullTable({ label, plans, groups }: Required<CompareTableProps>) {
  const prices = plans.some(({ price }) => price);
  const actions = plans.some(({ action }) => action);
  const lastRow = groups.at(-1)?.rows.at(-1);
  return (
    <div className="w-full rounded-ui-3xl ground-ui-surface bg-ui-bg-surface p-8 shadow-ui-sm max-ui-tablet:hidden forced-colors:border">
      {/* 每一列都留了最小的宽度，方案多、按钮的字长时放不下，在里面横向滑动。多出来的 1 给按钮的焦点描边 */}
      <SideScroller label={label} className="-m-1 rounded-ui-md p-1">
        <table className="w-full border-separate border-spacing-0 text-ui-lg wrap-anywhere text-ui-text-primary">
          <caption className="sr-only">{label}</caption>
          <colgroup>
            {[undefined, ...plans].map((plan) => (
              <col key={plan?.value ?? ""} style={{ width: `${100 / (plans.length + 1)}%` }} />
            ))}
          </colgroup>
          <thead>
            {/* 名称、价格、按钮各占一行：读屏走到每一格都会念列的标题，不能连价格和按钮一起念 */}
            <tr>
              <th scope="col" className="min-w-36">
                <span className="sr-only">项目</span>
              </th>
              {plans.map((plan) => (
                <th
                  key={plan.value}
                  scope="col"
                  className={cx(
                    "min-w-30 px-4 pt-5 text-ui-xl leading-ui-snug font-ui-bold",
                    !prices && !actions && "pb-5",
                    plan.featured && cx("rounded-t-ui-xl forced-colors:border-t", raised),
                  )}
                >
                  <PlanName {...plan} />
                </th>
              ))}
            </tr>
            {prices && (
              <tr>
                <th scope="row">
                  <span className="sr-only">价格</span>
                </th>
                {plans.map(({ value, price, featured }) => (
                  <td
                    key={value}
                    className={cx(
                      "px-4 pt-3 text-center align-top text-ui-md text-ui-text-secondary",
                      !actions && "pb-5",
                      featured && raised,
                    )}
                  >
                    {price}
                  </td>
                ))}
              </tr>
            )}
            {actions && (
              <tr>
                <th scope="row">
                  <span className="sr-only">选择方案</span>
                </th>
                {plans.map(({ value, action, featured }) => (
                  <td key={value} className={cx("px-4 pt-3 pb-5 text-center", featured && raised)}>
                    {action && (
                      // 列跟着按钮变宽，字不换行；长过 212 的才换，桌面上四档都放得下
                      <PlanButton
                        {...action}
                        featured={featured}
                        size="md"
                        className="w-max max-w-53"
                      />
                    )}
                  </td>
                ))}
              </tr>
            )}
          </thead>
          {groups.map(({ name, rows }, index) => (
            <tbody key={index}>
              {name && (
                <tr>
                  <th scope="rowgroup" className={cx("pt-6", groupName)}>
                    {name}
                  </th>
                  {plans.map(({ value, featured }) => (
                    <td key={value} className={cx(featured && raised)} />
                  ))}
                </tr>
              )}
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  <th scope="row" className={cx("h-14 py-3 pr-4 text-left font-ui-regular", line)}>
                    {row.name}
                  </th>
                  {plans.map(({ value, featured }) => (
                    <td
                      key={value}
                      className={cx(
                        "h-14 px-4 py-3 text-center",
                        featured ? cx(noLine, raised) : line,
                        featured && row === lastRow && "rounded-b-ui-xl forced-colors:border-b",
                      )}
                    >
                      <Value>{row.values[value]}</Value>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </SideScroller>
    </div>
  );
}

function OneByOne({ label, plans, groups }: Required<CompareTableProps>) {
  const [wanted, setWanted] = useState<string>();
  const has = (plan: ComparePlan) => plan.value === wanted;
  // 选的那档后来没有了，回到推荐的
  const current = (plans.find(has) ?? plans.find(({ featured }) => featured) ?? plans[0])?.value;
  return (
    <div className="flex w-full flex-col gap-4 ui-tablet:hidden">
      {plans.length > 1 && (
        <SegmentedControl
          label={label}
          options={plans.map(({ value, name }) => ({ value, label: name }))}
          value={current}
          onValueChange={setWanted}
          fill
        />
      )}
      <div className="relative rounded-ui-3xl ground-ui-surface bg-ui-bg-surface px-5 pt-2 pb-4 shadow-ui-sm forced-colors:border">
        {plans.map(({ value, ...plan }) => (
          <FoundPanel key={value} hidden={value !== current} onFound={() => setWanted(value)}>
            <table className="w-full table-fixed border-separate border-spacing-0 text-ui-lg wrap-anywhere text-ui-text-primary">
              <caption className="sr-only">
                {label}：
                <PlanName {...plan} />
              </caption>
              {/* 不按字数分宽窄：项目的字很长时，“50 人”这样短的也会被挤成两行 */}
              <colgroup>
                <col className="w-3/5" />
                <col />
              </colgroup>
              {groups.map((group, index) => (
                <tbody key={index}>
                  {group.name && (
                    <tr>
                      <th colSpan={2} scope="rowgroup" className={cx("pt-4", groupName)}>
                        {group.name}
                      </th>
                    </tr>
                  )}
                  {group.rows.map((row, rowIndex) => {
                    // 最上面没有组名时不画线，离卡片的边太近
                    const border = index + rowIndex === 0 && !group.name ? noLine : line;
                    return (
                      <tr key={rowIndex}>
                        <th
                          scope="row"
                          className={cx("h-12 py-2.5 pr-4 text-left font-ui-regular", border)}
                        >
                          {row.name}
                        </th>
                        <td className={cx("h-12 py-2.5 text-right font-ui-medium", border)}>
                          <Value>{row.values[value]}</Value>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              ))}
            </table>
          </FoundPanel>
        ))}
      </div>
    </div>
  );
}

const groupName = "pb-2 text-left text-ui-md font-ui-semibold text-ui-text-tertiary";

/** 推荐的一档只有浅底，读屏听不出来，补一句 */
const PlanName = ({ name, featured }: Pick<ComparePlan, "name" | "featured">) => (
  <>
    {name}
    {featured && <span className="sr-only">（推荐）</span>}
  </>
);

/** 对比单元格。图标旁边都有给读屏的字；没写的留空，不当成“不包含” */
function Value({ children }: { children: ReactNode }) {
  if (children === true || children === false) {
    const Icon = children ? Check : Minus;
    return (
      <>
        <Icon
          size={20}
          className={cx(
            "inline-block align-middle",
            children ? "text-ui-brand-text" : "text-ui-text-tertiary",
          )}
        />
        <span className="sr-only">{children ? "包含" : "不包含"}</span>
      </>
    );
  }
  if (children === undefined || children === null || children === "")
    return <span className="sr-only">没有说明</span>;
  return children;
}
