import { SkeletonBlock, SkeletonGroup } from "@ui/desktop/skeleton";
import { Row } from "../../row";

const skeletonCard = "w-90 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-5";

const SkeletonText = () => (
  <SkeletonGroup className="flex flex-col gap-3">
    <SkeletonBlock className="h-5 w-40 rounded-ui-sm" />
    <SkeletonBlock className="h-3 rounded-ui-sm" />
    <SkeletonBlock className="h-3 rounded-ui-sm" />
    <SkeletonBlock className="h-3 w-50 rounded-ui-sm" />
  </SkeletonGroup>
);

/** 两行文字各多长。长短不一才像真实内容 */
const SKELETON_ROWS = [
  ["h-3 w-30 rounded-ui-sm", "h-2 w-42 rounded-ui-sm"],
  ["h-3 w-40 rounded-ui-sm", "h-2 w-52 rounded-ui-sm"],
  ["h-3 w-24 rounded-ui-sm", "h-2 w-36 rounded-ui-sm"],
] as const;

const SkeletonCard = () => (
  <div className="flex min-w-0 flex-1 flex-col gap-3">
    <SkeletonBlock className="h-24 rounded-ui-lg" />
    <SkeletonBlock className="h-3 w-24 rounded-ui-sm" />
    <SkeletonBlock className="h-2 w-16 rounded-ui-sm" />
  </div>
);

export function SkeletonDemo() {
  return (
    <>
      <Row label="文字">
        <div className={skeletonCard}>
          <SkeletonText />
        </div>
      </Row>
      <Row label="列表">
        <div className={skeletonCard}>
          <SkeletonGroup className="flex flex-col">
            {SKELETON_ROWS.map(([title, detail]) => (
              <div key={title} className="flex min-h-14 items-center gap-3 px-3">
                <SkeletonBlock className="size-8 rounded-ui-full" />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <SkeletonBlock className={title} />
                  <SkeletonBlock className={detail} />
                </div>
              </div>
            ))}
          </SkeletonGroup>
        </div>
      </Row>
      <Row label="卡片">
        <div className={skeletonCard}>
          <SkeletonGroup className="flex gap-4">
            <SkeletonCard />
            <SkeletonCard />
          </SkeletonGroup>
        </div>
      </Row>
      <Row label="详情">
        <div className={skeletonCard}>
          <SkeletonGroup className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <SkeletonBlock className="size-10 rounded-ui-md" />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <SkeletonBlock className="h-4 w-35 rounded-ui-sm" />
                <SkeletonBlock className="h-2 w-22 rounded-ui-sm" />
              </div>
            </div>
            <SkeletonBlock className="h-20 rounded-ui-md" />
          </SkeletonGroup>
        </div>
      </Row>
      <Row label="头像大一些">
        <div className={skeletonCard}>
          <SkeletonGroup className="flex items-center gap-3">
            <SkeletonBlock className="size-16 rounded-ui-lg" />
            <SkeletonBlock className="h-3 w-40 rounded-ui-sm" />
          </SkeletonGroup>
        </div>
      </Row>
      <Row label="放在浮层里">
        <div className="w-90 rounded-ui-lg bg-ui-bg-raised ground-ui-raised p-5 shadow-ui-sm">
          <SkeletonText />
        </div>
      </Row>
    </>
  );
}
