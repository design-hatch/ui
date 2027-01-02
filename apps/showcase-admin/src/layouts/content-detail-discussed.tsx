import { Card } from "@ui/admin/card";
import type { ContentDetailProps } from "./content-detail";
import { BasicCard, ExpensesCard } from "./detail-cards";
import { DetailPage } from "./detail-page";
import { DetailRecords } from "./detail-records";
import { useContentDetail } from "./use-content-detail";

/** 要讨论、要追溯修改的详情：右栏一直停在那里，左边的内容往下滚时它不动。不到 1024 时排到下面 */
export function ContentDetailDiscussed({
  detail: initial,
  onBack,
  ...options
}: ContentDetailProps) {
  const detail = useContentDetail(initial, options);
  return (
    <DetailPage detail={detail} onBack={onBack}>
      <div className="grid items-start gap-4 max-md:gap-3 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-4 max-md:gap-3 lg:col-span-8">
          <BasicCard detail={detail} />
          <ExpensesCard detail={detail} />
        </div>
        {/* 高度是白板减去页头、间距和底边 */}
        <Card
          title="操作记录"
          className="lg:sticky lg:top-[calc(var(--height-ui-bar)+--spacing(4))] lg:col-span-4 lg:h-[calc(100cqh-var(--spacing)*29)] lg:min-h-90"
        >
          {/* 记录再多也不撑高卡片，只在自己那一块里滚 */}
          <div className="relative flex-1">
            <div className="lg:absolute lg:inset-0">
              <DetailRecords detail={detail} />
            </div>
          </div>
        </Card>
      </div>
    </DetailPage>
  );
}
