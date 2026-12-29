import { FileGrid } from "@/components/ui/file-item";
import { cx } from "@/components/ui/lib";
import { SkeletonBlock, SkeletonGroup } from "@/components/ui/skeleton";
import type { DocumentItem } from "./documents";
import { fileSize } from "./file-size";
import { ICONS, type InboxViewProps, listProps } from "./inbox-list";

export type InboxGridProps = InboxViewProps & {
  /** 不能选、不能打开的，返回原因 */
  lockedReason: (item: DocumentItem) => string | false;
};

/** 收件箱的宫格。和表格是同一份选中、同一个先后，行尾的“更多”在右键菜单里 */
export const InboxGrid = ({ lockedReason, ...view }: InboxGridProps) => (
  <FileGrid
    {...listProps(view)}
    className="min-h-0 flex-1"
    items={view.inbox.rows.map((item) => {
      const disabled = lockedReason(item) !== false;
      return {
        key: item.id,
        name: item.name,
        // 一格里放不下整句原因
        detail: disabled ? "联网后可用" : fileSize(item.size),
        icon: ICONS[item.kind],
        disabled,
      };
    })}
  />
);

/** 长短不一才像真实的名称 */
const NAMES = ["w-16", "w-20", "w-12", "w-18"];

/** 首次加载时的宫格。大小和间距照 FileGrid：一格最窄 144，预览 96、名称 24、说明 18 */
export const InboxGridSkeleton = () => (
  <SkeletonGroup className="min-h-0 flex-1 overflow-clip">
    <div className="grid grid-cols-[repeat(auto-fill,minmax(--spacing(36),1fr))] gap-4 p-4">
      {Array.from({ length: 24 }, (_, index) => (
        <div key={index} className="flex min-w-0 flex-col items-center gap-1 p-2">
          <div className="flex h-24 items-center">
            <SkeletonBlock className="size-12 rounded-ui-md" />
          </div>
          <div className="flex h-6 items-center">
            <SkeletonBlock className={cx("h-3 rounded-ui-sm", NAMES[index % NAMES.length])} />
          </div>
          <div className="flex h-4.5 items-center">
            <SkeletonBlock className="h-2 w-10 rounded-ui-sm" />
          </div>
        </div>
      ))}
    </div>
  </SkeletonGroup>
);
