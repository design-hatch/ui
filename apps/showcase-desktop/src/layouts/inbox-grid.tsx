import { FileGrid } from "@/components/ui/file-item";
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
