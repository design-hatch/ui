import { Skeleton, SkeletonBlock, SkeletonGroup } from "@ui/desktop/skeleton";
import { Row } from "../../row";

const skeletonCard = "w-90 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-5";

export function SkeletonDemo() {
  return (
    <>
      <Row label="文字">
        <div className={skeletonCard}>
          <Skeleton />
        </div>
      </Row>
      <Row label="列表">
        <div className={skeletonCard}>
          <Skeleton type="list" />
        </div>
      </Row>
      <Row label="卡片">
        <div className={skeletonCard}>
          <Skeleton type="card" />
        </div>
      </Row>
      <Row label="详情">
        <div className={skeletonCard}>
          <Skeleton type="detail" />
        </div>
      </Row>
      <Row label="自己拼">
        <div className={skeletonCard}>
          <SkeletonGroup className="flex items-center gap-3">
            <SkeletonBlock className="size-16 rounded-ui-lg" />
            <SkeletonBlock className="h-3 w-40 rounded-ui-sm" />
          </SkeletonGroup>
        </div>
      </Row>
      <Row label="放在浮层里">
        <div className="w-90 rounded-ui-lg bg-ui-bg-raised ground-ui-raised p-5 shadow-ui-sm">
          <Skeleton />
        </div>
      </Row>
    </>
  );
}
