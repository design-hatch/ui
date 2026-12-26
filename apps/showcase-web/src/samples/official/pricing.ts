import type { Period } from "../../layouts/pricing";
import { PLANS, pricing } from "../pricing";

const FREE = "/sign-up";
const TEAM = "/sign-up?plan=team";
const SALES = "/contact";
const HREFS = [FREE, TEAM, SALES];

/** 价格页的一个周期：三档价格和逐项对比用同一组数字 */
const period = (value: "month" | "year", label: string): Period => {
  const cards = pricing(value).map((card, index) => ({
    ...card,
    action: { label: card.action.label, href: HREFS[index] ?? FREE },
  }));
  const team = value === "year" ? "¥36 / 人 / 月" : "¥45 / 人 / 月";
  const plans = PLANS.map((plan, index) => ({
    ...plan,
    price: plan.featured ? team : plan.price,
    action: plan.action && { label: plan.action.label, href: HREFS[index] ?? FREE },
  }));
  return { value, label, cards, plans };
};

export const PRICING_PERIODS = [period("month", "按月付"), period("year", "按年付，省 20%")];
