import { FileText, Image, Presentation, Sheet } from "lucide-react";
import type { FileGridProps } from "@/components/ui/file-item";
import type { DocumentItem } from "./documents";
import type { InboxState } from "./use-inbox";

export const ICONS = { text: FileText, sheet: Sheet, image: Image, slides: Presentation };

export type InboxViewProps = {
  inbox: InboxState;
  /** 读屏念的名称，和标题一样 */
  label: string;
  onOpen: (item: DocumentItem) => void;
  onRemove: (list: readonly DocumentItem[]) => void;
};

/** 表格和宫格一样的那些：选中、打开、改名、删除 */
export function listProps({ inbox, label, onOpen, onRemove }: InboxViewProps) {
  return {
    label,
    selected: inbox.selected,
    onSelectedChange: inbox.setSelected,
    hidden: inbox.isHidden,
    onOpen: (id) => {
      const item = inbox.rows.find((row) => row.id === id);
      if (item) onOpen(item);
    },
    onDelete: () => onRemove(inbox.chosen),
    onRename: inbox.rename,
    renaming: inbox.renaming,
    onRenamingChange: inbox.setRenaming,
  } satisfies Partial<FileGridProps>;
}
