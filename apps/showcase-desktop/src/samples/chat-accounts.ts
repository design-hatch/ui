import type { Account } from "../layouts/account-menu";
import type { DocumentItem } from "../layouts/documents";
import { DOCUMENTS } from "./documents";
import { ME } from "./people";

export const ACCOUNTS: readonly [Account, ...Account[]] = [
  { id: "personal", ...ME },
  { id: "work", name: "张三（工作）", email: "work@example.com", mark: "工作" },
];

/** 工作账号里的收件箱是另外一些文件 */
const WORK = new Set(["季度汇报", "预算表", "使用说明"]);
const DOCUMENTS_AT_WORK = DOCUMENTS.filter(
  ({ name }) => WORK.has(name) || /工作周报|例会记录|费用明细/.test(name),
);

export const documentsOf = (account: string): readonly DocumentItem[] =>
  account === "work" ? DOCUMENTS_AT_WORK : DOCUMENTS;
