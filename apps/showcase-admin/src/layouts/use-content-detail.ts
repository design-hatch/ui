import { useState } from "react";
import type { UploadFile } from "@/components/ui/file-upload";
import { attempt, wait } from "./attempt";
import { changesOf, type Content } from "./content";
import type { ContentRecord } from "./content-records";
import type { Expense } from "./expense-table";

export const VISIBILITIES = ["全公司", "本部门", "仅成员"] as const;
export type Visibility = (typeof VISIBILITIES)[number];

export type ContentDetail = {
  content: Content;
  /** 怎么来的，例如“手动创建” */
  source: string;
  visibility: Visibility;
  expenses: readonly Expense[];
  attachments: readonly UploadFile[];
  /** 从新到旧 */
  records: readonly ContentRecord[];
};

/** 一条内容的详情和能做的操作。改了什么都会在操作记录里多一条 */
export function useContentDetail(
  initial: ContentDetail,
  { now, me, onRename }: { now: string; me: string; onRename?: (name: string) => void },
) {
  const [detail, setDetail] = useState(initial);
  /** 写了一半的评论，切到别的标签再回来还在 */
  const [draft, setDraft] = useState("");
  /** 正在发表。和草稿放在一起，切走再回来也不能再点一次 */
  const [sending, setSending] = useState(false);
  const { content } = detail;

  const change = (next: Partial<ContentDetail>, record: Partial<ContentRecord>) =>
    setDetail((before) => ({
      ...before,
      ...next,
      records: [
        { id: `record-${before.records.length}`, name: me, action: "", time: now, ...record },
        ...before.records,
      ],
    }));
  const save = (next: Content) => {
    const changes = changesOf(content, next);
    if (next.name !== content.name) onRename?.(next.name);
    if (changes.length > 0)
      change(
        { content: { ...next, updated: now } },
        { action: `修改了 ${changes.length} 个字段`, changes },
      );
  };
  return {
    ...detail,
    now,
    save,
    /** 启用和停用互换，返回换成了哪个 */
    toggle: () => {
      const status = content.status === "停用" ? "启用" : "停用";
      save({ ...content, status });
      return status;
    },
    setVisibility: (visibility: Visibility) =>
      change(
        { visibility },
        {
          action: "修改了 1 个字段",
          changes: [{ field: "可见范围", from: detail.visibility, to: visibility }],
        },
      ),
    draft,
    setDraft,
    sending,
    /** 发表评论。没成功时返回原因，草稿留着 */
    comment: async (text: string) => {
      setSending(true);
      const reason = await attempt(async () => {
        await wait(600);
        change({}, { action: "发表了评论", comment: text });
        setDraft("");
      });
      setSending(false);
      return reason;
    },
  };
}

export type ContentDetailModel = ReturnType<typeof useContentDetail>;
