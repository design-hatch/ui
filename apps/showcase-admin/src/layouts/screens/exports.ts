import { fakeRequest } from "../../samples/fake-request";
import { type Reads, startExport, startExportOf } from "../../samples/tasks";
import type { ContentListProps } from "../content-list";
import type { ExportRequest } from "../export-dialog";

/** 内容列表的导出。接口收下以后，右下角开始走进度。全部数据的数量照设计稿写 */
export const EXPORTS = {
  total: 2860,
  onExport: async (request) => {
    const reason = await fakeRequest();
    if (!reason) startExport("导出内容", request);
    return reason;
  },
} satisfies ContentListProps["exports"];

/** 成员、操作日志这些自己有数据的 */
export const exportRows =
  <Row>(name: string, reads: Reads<Row>) =>
  async (request: ExportRequest, rows: readonly Row[]) => {
    const reason = await fakeRequest();
    if (!reason) startExportOf(name, request, rows, reads);
    return reason;
  };
