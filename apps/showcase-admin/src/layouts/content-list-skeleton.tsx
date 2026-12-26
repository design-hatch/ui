import { SkeletonBlock, SkeletonGroup } from "@/components/ui/skeleton";
import { Table } from "@/components/ui/table";
import type { Content } from "../samples/content";
import { contentColumns } from "./content-columns";

const noop = () => {};
const COLUMNS = contentColumns({ onEdit: noop, onToggle: noop, onDelete: noop });
const NONE: readonly Content[] = [];

/**
 * 第一次打开内容列表时的占位，每一条带的高度、表格的列都和 ContentList 一样，换成真的内容时不会跳。
 * 之后换页、刷新只用表格自己的 loading
 */
export const ContentListSkeleton = () => (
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
      columns={COLUMNS}
      rows={NONE}
      rowKey={({ id }) => id}
      selection={{ selected: new Set(), onChange: noop, rowLabel: ({ name }) => name }}
      loading
      className="flex-1"
    />
  </>
);
