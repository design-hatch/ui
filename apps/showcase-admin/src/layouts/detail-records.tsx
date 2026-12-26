import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextArea } from "@/components/ui/text-area";
import { ContentRecords } from "./content-records";
import type { ContentDetailModel } from "./use-content-detail";

const KINDS = [
  { value: "all", label: "全部" },
  { value: "comment", label: "评论" },
  { value: "change", label: "修改" },
] as const;
const MAX = 200;

/** 操作记录和评论框。高度由外面定，记录在自己这一块里滚动 */
export function DetailRecords({ detail }: { detail: ContentDetailModel }) {
  const { records, now, draft, setDraft, sending } = detail;
  const [kind, setKind] = useState<(typeof KINDS)[number]["value"]>("all");
  const [error, setError] = useState<string>();
  const list = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const errorId = useId();

  const shown = records.filter(
    ({ comment, changes }) => kind === "all" || (kind === "comment" ? comment : changes),
  );
  const submit = async () => {
    if (sending) return;
    const text = draft.trim();
    const wrong = !text
      ? "先写几句再发表"
      : Array.from(text).length > MAX && `最多 ${MAX} 个字，去掉几个`;
    if (wrong) {
      setError(wrong);
      return input.current?.focus();
    }
    const reason = await detail.comment(text);
    if (reason) return setError(reason);
    // 正在看“修改”时，新评论不在里面，换回全部；最新的在最上面，滚过去才看得到
    if (kind === "change") setKind("all");
    list.current?.scrollTo(0, 0);
    // 等的时候打开了别的，焦点就不拉回来
    const at = document.activeElement;
    if (at === document.body || form.current?.contains(at)) input.current?.focus();
  };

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
      <form
        ref={form}
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
        className="flex shrink-0 flex-col gap-2"
      >
        <TextArea
          ref={input}
          aria-label="评论"
          aria-describedby={error && errorId}
          placeholder="写评论，用 @ 提醒别人"
          max={MAX}
          value={draft}
          onValueChange={(next) => {
            setDraft(next);
            setError(undefined);
          }}
          error={error !== undefined}
          readOnly={sending}
        />
        <div className="flex items-center justify-end gap-3">
          <p id={errorId} role="alert" className="min-w-0 flex-1 text-ui-sm text-ui-error-text">
            {error}
          </p>
          <Button type="submit" size="sm" loading={sending}>
            发表
          </Button>
        </div>
      </form>
    </div>
  );
}
