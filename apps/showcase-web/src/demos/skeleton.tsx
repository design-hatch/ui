import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";

const Item = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex w-full max-w-96 flex-col gap-2">
    <span className="text-ui-sm text-ui-text-secondary">{label}</span>
    {children}
  </div>
);

/** 只让第一块念“正在加载”，其余的不念 */
export function SkeletonDemo() {
  return (
    <div className="flex flex-wrap items-start gap-8">
      <Item label="正文">
        <Skeleton />
      </Item>
      <Item label="内容卡片">
        <Skeleton type="card" label={false} />
      </Item>
      <Item label="列表">
        <Skeleton type="list" label={false} />
      </Item>
      <Item label="区块标题">
        <Skeleton type="heading" label={false} />
      </Item>
    </div>
  );
}
