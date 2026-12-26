import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

/** 图表放在卡片里的样子：标题和图例一行，图和卡片一样宽。narrow 是两张并排时的宽度 */
export const ChartBox = ({
  title,
  actions,
  narrow = false,
  children,
}: {
  title: string;
  actions?: ReactNode;
  narrow?: boolean;
  children: ReactNode;
}) => (
  <Card
    title={title}
    actions={actions}
    className={narrow ? "w-93.5 max-w-full" : "w-190.5 max-w-full"}
  >
    {children}
  </Card>
);
