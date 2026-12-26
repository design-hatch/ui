import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { TextArea } from "@/components/ui/text-area";
import { toast } from "@/components/ui/toast";
import { useHere } from "./use-here";

const MAX = 200;

/** 评论框。写了一半的和正在发表都由外面记着，切走再回来还在，也不会再发一次 */
export function CommentForm({
  draft,
  onDraftChange,
  sending,
  onSend,
  onSent,
}: {
  draft: string;
  onDraftChange: (draft: string) => void;
  sending: boolean;
  /** 没成功时返回原因 */
  onSend: (text: string) => Promise<string | undefined>;
  /** 发表好了，例如滚到新的那一条 */
  onSent?: () => void;
}) {
  const [error, setError] = useState<string>();
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const errorId = useId();
  const here = useHere();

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
    const reason = await onSend(text);
    // 已经翻到别的一条了，这里写什么都看不见
    if (!here.current) return void (reason && toast.error(`评论没有发表：${reason}`));
    if (reason) return setError(reason);
    onSent?.();
    // 等的时候打开了别的，焦点就不拉回来
    const at = document.activeElement;
    if (at === document.body || form.current?.contains(at)) input.current?.focus();
  };

  return (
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
          onDraftChange(next);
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
  );
}
