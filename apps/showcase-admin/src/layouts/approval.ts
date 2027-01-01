import type { UploadFile } from "../components/file-upload";
import { type Decided, verbOf } from "./approval-progress.ts";
import type { ContentRecord } from "./content-records";
import type { Expense } from "./expense-table";

/** 申请里填的一项 */
export type ApprovalField = { label: string; /** 没填时不传 */ value?: string };

/** 一条审批。时间都写成 2026-12-23 14:30 */
export type Approval = {
  id: string;
  /** 编号，例如 A-1024 */
  code: string;
  title: string;
  /** 谁提交的 */
  by: string;
  department: string;
  submitted: string;
  /** 最晚什么时候处理 */
  due?: string;
  /** 列表里的一句话 */
  summary: string;
  unread?: boolean;
  /** 编号、申请人和部门以外的 */
  fields: readonly ApprovalField[];
  expenses?: readonly Expense[];
  attachments?: readonly UploadFile[];
  /** 从旧到新 */
  records: readonly ContentRecord[];
  /** 处理过才有 */
  decided?: Decided;
};

/** 处理完：记下结果，操作记录里多一条。拒绝的原因申请人要看得到，和评论一样写出来 */
export const decide = (approval: Approval, decided: Decided): Approval => ({
  ...approval,
  unread: false,
  decided,
  records: [
    ...approval.records,
    {
      id: `decided-${approval.records.length}`,
      name: decided.by,
      action: `${verbOf(decided)}了申请`,
      time: decided.at,
      ...(!decided.passed && { comment: decided.reason }),
    },
  ],
});
