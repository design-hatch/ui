import type { CompareGroup } from "@ui/web/compare-table";
import type { PricingCardProps } from "../components/pricing-card";
import type { Plan } from "../layouts/blocks/plan-column";

// 照抄设计稿 web.lib.pen 的价格卡和对比表
export type Period = "month" | "year";

export const PERIODS = [
  { value: "month", label: "按月付" },
  { value: "year", label: "按年付", badge: <span className="text-ui-success-text">省 20%</span> },
];

/** 按月付的数字设计稿没画，按“省 20%”倒推 */
export const pricing = (period: Period): PricingCardProps[] => [
  {
    name: "免费版",
    description: "适合刚开始的小团队",
    price: "¥0",
    billing: "永久免费",
    action: { label: "免费开始", href: "#pricing-card" },
    features: [
      { label: "最多 5 位成员" },
      { label: "2 GB 存储空间" },
      { label: "30 天历史记录" },
      { label: "成员权限", excluded: true },
      { label: "单点登录", excluded: true },
    ],
  },
  {
    variant: "featured",
    name: "团队版",
    badge: "多数团队的选择",
    description: "适合需要分工协作的团队",
    price: period === "year" ? "¥36" : "¥45",
    billing: period === "year" ? "每人每月，按年付费共 ¥432" : "每人每月，按月付费",
    action: { label: "免费试用 14 天", href: "#pricing-card" },
    features: [
      { label: "最多 50 位成员" },
      { label: "200 GB 存储空间" },
      { label: "1 年历史记录" },
      { label: "成员权限" },
      { label: "单点登录", excluded: true },
    ],
  },
  {
    variant: "custom",
    name: "企业版",
    description: "适合有安全和合规要求的组织",
    price: "联系我们",
    billing: "按人数和部署方式报价",
    action: { label: "预约沟通", href: "#pricing-card" },
    features: [
      { label: "不限成员数" },
      { label: "存储空间按需" },
      { label: "不限历史记录" },
      { label: "成员权限" },
      { label: "单点登录" },
    ],
  },
];

export const PLANS: Plan[] = [
  {
    value: "free",
    name: "免费版",
    price: "永久免费",
    action: { label: "免费开始", href: "#compare-table" },
  },
  {
    value: "team",
    name: "团队版",
    price: "¥36 / 人 / 月",
    action: { label: "免费试用", href: "#compare-table" },
    featured: true,
  },
  {
    value: "business",
    name: "企业版",
    price: "按需报价",
    action: { label: "预约沟通", href: "#compare-table" },
  },
];

export const COMPARE: CompareGroup[] = [
  {
    title: "用量",
    rows: [
      { title: "成员上限", values: { free: "5 人", team: "50 人", business: "不限" } },
      { title: "存储空间", values: { free: "2 GB", team: "200 GB", business: "按需" } },
      { title: "历史记录", values: { free: "30 天", team: "1 年", business: "不限" } },
    ],
  },
  {
    title: "协作",
    rows: [
      { title: "多人同时编辑", values: { free: true, team: true, business: true } },
      { title: "成员权限", values: { free: false, team: true, business: true } },
      { title: "外部访客", values: { free: "2 人", team: "不限", business: "不限" } },
    ],
  },
  {
    title: "安全和支持",
    rows: [
      { title: "单点登录", values: { free: false, team: false, business: true } },
      { title: "操作记录", values: { free: false, team: true, business: true } },
      { title: "客服响应", values: { free: "工作日", team: "4 小时内", business: "专属顾问" } },
    ],
  },
];
