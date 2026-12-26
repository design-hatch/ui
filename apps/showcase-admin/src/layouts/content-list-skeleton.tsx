import { SkeletonBlock, SkeletonGroup } from "@/components/ui/skeleton";
import { Table } from "@/components/ui/table";
import type { Content } from "./content";
import { contentColumns, ON_TABLET } from "./content-columns";
import { useScreen } from "./use-screen";

const noop = () => {};
const COLUMNS = contentColumns({ onEdit: noop, onToggle: noop, onDelete: noop });
const NONE: readonly Content[] = [];

/**
 * 第一次打开内容列表时的占位，每一条带的高度、表格的列都和 ContentList 一样，换成真的内容时不会跳。
 * 之后换页、刷新只用表格自己的 loading
 */
export function ContentListSkeleton() {
  const screen = useScreen();
  if (screen === "phone")
    return (
      <SkeletonGroup className="relative flex flex-col gap-3 px-4 pt-2.75">
        <div className="flex gap-2">
          <SkeletonBlock className="h-8 flex-1 rounded-ui-sm" />
          <SkeletonBlock className="h-8 w-19 rounded-ui-sm" />
        </div>
        {Array.from({ length: 6 }, (_, index) => (
          <SkeletonBlock key={index} className="h-29 rounded-ui-md" />
        ))}
      </SkeletonGroup>
    );
  return (
    <>
      <SkeletonGroup className="relative shrink-0">
        <div className="flex h-12 items-center justify-between border-b border-ui-border-default px-6">
          <SkeletonBlock className="h-6 w-40 rounded-ui-sm" />
          <SkeletonBlock className="h-8 w-22 rounded-ui-sm" />
        </div>
        <div className="flex h-12 items-start gap-2 border-b border-ui-border-default px-6 pt-2">
          <SkeletonBlock className="h-8 w-60 rounded-ui-sm" />
          <SkeletonBlock className="h-8 w-36 rounded-ui-sm" />
          <SkeletonBlock className="h-8 w-36 rounded-ui-sm" />
        </div>
      </SkeletonGroup>
      <Table
        label="内容列表"
        columns={
          screen === "tablet"
            ? COLUMNS.filter(({ key }) => !ON_TABLET.basic.includes(key))
            : COLUMNS
        }
        rows={NONE}
        rowKey={({ id }) => id}
        selection={{ selected: new Set(), onChange: noop, rowLabel: ({ name }) => name }}
        loading
        className="flex-1"
      />
    </>
  );
}
