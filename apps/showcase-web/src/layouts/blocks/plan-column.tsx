import type { ReactNode } from "react";
import { Button } from "@ui/web/button";
import type { CompareColumn } from "@ui/web/compare-table";
import type { PlanAction } from "../../components/pricing-card";

export type Plan = {
  /** 方案的代号，逐项对比里用它对应 */
  value: string;
  name: string;
  /** 写好的价格，例如“¥36 / 人 / 月” */
  price?: ReactNode;
  action?: PlanAction;
  /** 推荐的一档，和价格卡里的是同一个 */
  featured?: boolean;
};

/** 一个方案在对比表里的一列：价格写在名称下面，推荐的用主要按钮 */
export const planColumn = ({ value, name, price, action, featured }: Plan): CompareColumn => ({
  value,
  title: name,
  description: price,
  action: action && <PlanButton action={action} featured={featured} />,
  highlighted: featured,
});

/** 列跟着按钮变宽，字不换行；长过 212 的才换，桌面上四档都放得下 */
const PlanButton = ({
  action: { label, ...target },
  featured,
}: {
  action: PlanAction;
  featured?: boolean;
}) => (
  <Button
    {...target}
    variant={featured ? "primary" : "secondary"}
    size="md"
    className="w-max max-w-53"
  >
    <span className="min-w-0 py-2 text-center wrap-anywhere whitespace-normal">{label}</span>
  </Button>
);
