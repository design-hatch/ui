import type { ReactNode } from "react";
import { Card } from "@ui/web/card";
import { SkeletonBlock, SkeletonGroup } from "@ui/web/skeleton";

const Item = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex w-full max-w-96 flex-col gap-2">
    <span className="text-ui-sm text-ui-text-secondary">{label}</span>
    {children}
  </div>
);

/** 列表每行两条的宽度，长短不一才像真实内容 */
const ROWS = [
  ["h-4 w-45", "h-3.5 w-65"],
  ["h-4 w-39", "h-3.5 w-61"],
  ["h-4 w-33", "h-3.5 w-57"],
] as const;

const Bar = ({ className }: { className: string }) => (
  <SkeletonBlock className={`rounded-ui-full ${className}`} />
);

/** 照着真实内容的排布拼。只让第一块念“正在加载”，其余的不念 */
export function SkeletonDemo() {
  return (
    <div className="flex flex-wrap items-start gap-8">
      <Item label="正文">
        <SkeletonGroup className="flex flex-col gap-3">
          <Bar className="h-4" />
          <Bar className="h-4" />
          <Bar className="h-4" />
          <Bar className="h-4 w-60" />
        </SkeletonGroup>
      </Item>
      <Item label="内容卡片">
        <SkeletonGroup label={false}>
          <Card
            header={<SkeletonBlock className="aspect-video" />}
            className="overflow-hidden"
            classNames={{ header: "m-0 rounded-none", content: "gap-3 p-6" }}
          >
            <Bar className="h-5 w-18" />
            <Bar className="h-5.5 w-70" />
            <Bar className="h-3.5" />
            <Bar className="h-3.5 w-50" />
          </Card>
        </SkeletonGroup>
      </Item>
      <Item label="列表">
        <SkeletonGroup label={false} className="flex flex-col gap-5">
          {ROWS.map(([title, note]) => (
            <div key={title} className="flex items-center gap-3">
              <Bar className="size-12" />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <Bar className={title} />
                <Bar className={note} />
              </div>
            </div>
          ))}
        </SkeletonGroup>
      </Item>
      <Item label="区块标题">
        <SkeletonGroup label={false} className="flex flex-col items-center gap-4">
          <Bar className="h-5 w-24" />
          <Bar className="h-9 w-80" />
          <Bar className="h-4.5 w-60" />
        </SkeletonGroup>
      </Item>
    </div>
  );
}
