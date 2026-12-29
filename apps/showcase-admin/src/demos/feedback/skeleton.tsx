import { Skeleton, SkeletonBlock, SkeletonGroup } from "@/components/ui/skeleton";
import { Row } from "../../row";

export function SkeletonDemo() {
  return (
    <>
      <Row label="文字">
        <Skeleton className="w-70" />
      </Row>
      <Row label="卡片">
        <Skeleton type="card" label={false} className="w-70" />
      </Row>
      <Row label="列表">
        <Skeleton type="list" label={false} className="w-80" />
      </Row>
      <Row label="详情">
        <Skeleton type="detail" label={false} className="w-93.5" />
      </Row>
      <Row label="图表">
        <Skeleton type="chart" label={false} className="w-180.5" />
      </Row>
      <Row label="自己拼">
        <SkeletonGroup label={false} className="flex items-center gap-3">
          <SkeletonBlock className="size-16 rounded-ui-full" />
          <SkeletonBlock className="h-6 w-40 rounded-ui-sm" />
        </SkeletonGroup>
      </Row>
    </>
  );
}
