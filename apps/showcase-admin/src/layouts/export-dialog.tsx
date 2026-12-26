import { Dialog } from "@/components/ui/dialog";

/** 导出哪些、什么格式、哪几个字段 */
export type ExportRequest = {
  range: "selected" | "found" | "all";
  format: "xlsx" | "csv";
  fields: readonly string[];
};

export type ExportDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 勾选了几条，没有勾选时是 0 */
  selected: number;
  /** 现在的筛选有几条 */
  found: number;
  /** 不管筛选，一共几条 */
  total: number;
  /** 表格现在显示着哪些列，值是列的 key。字段默认和它一致 */
  shown: readonly string[];
  /** 没成功时返回原因 */
  onExport: (request: ExportRequest) => Promise<string | undefined>;
};

/** 导出：选范围、格式和字段 */
export function ExportDialog({ open, onOpenChange }: ExportDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="导出" footer={null}>
      {null}
    </Dialog>
  );
}
