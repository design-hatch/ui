import type { PricingCardProps } from "@/components/ui/pricing-card";

// 照抄设计稿 web.lib.pen 的价格卡
export type Period = "month" | "year";

export const PERIODS = [
  { value: "month", label: "按月付" },
  { value: "year", label: "按年付", note: "省 20%" },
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
