import { fakeRequest } from "../../samples/fake-request";
import { CONTENT_READS, type Reads, startExport } from "../../samples/tasks";
import type { ContentListProps } from "../content-list";
import type { ExportRequest } from "../export-dialog";

/** 接口收下以后，右下角开始走进度 */
export const exportRows =
  <Row>(name: string, reads: Reads<Row>) =>
  async (request: ExportRequest, rows: readonly Row[]) => {
    const reason = await fakeRequest();
    if (!reason) startExport(name, request, rows, reads);
    return reason;
  };

/** 内容列表的导出。全部数据的数量照设计稿写，文件里只有示例的那些 */
export const EXPORTS = {
  total: 2860,
  onExport: exportRows("导出内容", CONTENT_READS),
} satisfies ContentListProps["exports"];
