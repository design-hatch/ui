import { DOCUMENTS } from "./documents";
import { MB } from "../layouts/file-size";

/** 设计稿里离线时置灰的两份，往前的大文件也没有下载 */
const NOT_DOWNLOADED = ["场地照片", "季度汇报"];
export const OFFLINE_DOCUMENTS = DOCUMENTS.map((item, index) => ({
  ...item,
  cloudOnly: NOT_DOWNLOADED.includes(item.name) || (index > 10 && item.size > 8 * MB),
}));

/** 加载失败时给客服看的 */
export const LOAD_DETAIL = `时间：2026-12-23 14:30:08
错误：连接超时（ETIMEDOUT）
地址：api.example.com/documents
请求编号：7f3a-91c2-40de`;

/** 同步时发现的另一份：和这台电脑上的同时改过 */
export const CONFLICT = {
  name: "项目计划",
  theirs: { owner: "李四", modified: "2026-12-23 14:26", size: 2.3 * MB },
};
