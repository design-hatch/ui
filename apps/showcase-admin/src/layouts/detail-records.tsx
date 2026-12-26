import { useRef, useState } from "react";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { CommentForm } from "./comment-form";
import { ContentRecords } from "./content-records";
import type { ContentDetailModel } from "./use-content-detail";

const KINDS = [
  { value: "all", label: "全部" },
  { value: "comment", label: "评论" },
  { value: "change", label: "修改" },
] as const;

/** 操作记录和评论框。高度由外面定，记录在自己这一块里滚动 */
export function DetailRecords({ detail }: { detail: ContentDetailModel }) {
  const { records, now, draft, setDraft, sending } = detail;
  const [kind, setKind] = useState<(typeof KINDS)[number]["value"]>("all");
  const list = useRef<HTMLDivElement>(null);

  const shown = records.filter(
    ({ comment, changes }) => kind === "all" || (kind === "comment" ? comment : changes),
  );
  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <SegmentedControl
        aria-label="看哪些记录"
        options={KINDS}
        value={kind}
        onValueChange={setKind}
        className="self-start"
      />
      <div ref={list} className="relative min-h-0 flex-1 overflow-y-auto">
        {shown.length > 0 ? (
          <ContentRecords records={shown} now={now} />
        ) : (
          <p className="text-ui-sm text-ui-text-secondary">
            {kind === "comment" ? "还没有评论" : "还没有修改过"}
          </p>
        )}
      </div>
      <CommentForm
        draft={draft}
        onDraftChange={setDraft}
        sending={sending}
        onSend={detail.comment}
        onSent={() => {
          // 正在看“修改”时，新评论不在里面，换回全部；最新的在最上面，滚过去才看得到
          if (kind === "change") setKind("all");
          list.current?.scrollTo(0, 0);
        }}
      />
    </div>
  );
}
