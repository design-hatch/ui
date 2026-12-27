import { Button } from "@/components/ui/button";

/** 选这个方案以后做什么，价格卡和对比表都用它。会跳转的写 href，其余写 onClick */
export type PlanAction = { label: string } & (
  | { href: string; external?: boolean; onClick?: undefined; loading?: undefined }
  | { onClick: () => void; loading?: boolean; href?: undefined; external?: undefined }
);

/** 推荐的一档用主要按钮，其余用次要。字比按钮宽时换行，不伸到外面 */
export const PlanButton = ({
  label,
  featured = false,
  ...rest
}: PlanAction & { featured?: boolean; size: "md" | "lg"; className?: string }) => (
  <Button {...rest} variant={featured ? "primary" : "secondary"}>
    <span className="min-w-0 py-2 text-center wrap-anywhere whitespace-normal">{label}</span>
  </Button>
);
