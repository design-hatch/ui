import { Card } from "@/components/ui/card";
import type { ContentDetailProps } from "./content-detail";
import { BasicCard, ExpensesCard } from "./detail-cards";
import { DetailPage } from "./detail-page";
import { DetailRecords } from "./detail-records";
import { useContentDetail } from "./use-content-detail";

/** 要讨论、要追溯修改的详情：右栏一直停在那里，左边的内容往下滚时它不动 */
export function ContentDetailDiscussed({
  detail: initial,
  onBack,
  ...options
}: ContentDetailProps) {
  const detail = useContentDetail(initial, options);
  return (
    <DetailPage detail={detail} onBack={onBack}>
      <div className="grid grid-cols-12 items-start gap-4">
        <div className="col-span-8 flex min-w-0 flex-col gap-4">
          <BasicCard detail={detail} />
          <ExpensesCard detail={detail} />
        </div>
        {/* 高度是白板减去页头、间距和底边 */}
        <Card
          title="操作记录"
          className="sticky top-16 col-span-4 h-[calc(100cqh-var(--spacing)*29)] min-h-90"
        >
          {/* 记录再多也不撑高卡片，只在自己那一块里滚 */}
          <div className="relative flex-1">
            <div className="absolute inset-0">
              <DetailRecords detail={detail} />
            </div>
          </div>
        </Card>
      </div>
    </DetailPage>
  );
}
