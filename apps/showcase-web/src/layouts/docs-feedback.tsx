"use client";

import { ThumbsDown, ThumbsUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@ui/web/button";
import { type Submit, useSubmit } from "./use-submit";

const THANKS = { yes: "谢谢，已经记下。", no: "已经记下，我们会改这一页。" };

/** 每页最后问一句有没有帮助。点了以后换成一句回答，不能再点 */
export function DocsFeedback({ onFeedback }: { onFeedback: Submit<boolean> }) {
  const [answer, setAnswer] = useState<keyof typeof THANKS>("yes");
  const { status, failure, submit } = useSubmit(onFeedback);
  const thanks = useRef<HTMLParagraphElement>(null);
  const done = status === "done";
  useEffect(() => {
    // 刚才点的按钮没了，把焦点接住，读屏也会念出来
    if (done && document.activeElement === document.body)
      thanks.current?.focus({ preventScroll: true });
  }, [done]);

  const choose = (own: keyof typeof THANKS) => ({
    loading: status === "busy" && answer === own,
    onClick: () => {
      if (status === "busy") return;
      setAnswer(own);
      void submit(own === "yes");
    },
  });
  return (
    <div className="flex flex-col gap-3 pt-6 pb-2">
      <div className="flex min-h-10 flex-col gap-3 ui-tablet:flex-row ui-tablet:items-center">
        {done ? (
          <p ref={thanks} tabIndex={-1} className="text-ui-lg font-ui-medium outline-none">
            {THANKS[answer]}
          </p>
        ) : (
          <>
            <p className="text-ui-lg font-ui-medium">这一页有帮助吗？</p>
            <div className="flex gap-2">
              <Button variant="secondary" size="md" icon={<ThumbsUp />} {...choose("yes")}>
                有帮助
              </Button>
              <Button variant="secondary" size="md" icon={<ThumbsDown />} {...choose("no")}>
                没帮助
              </Button>
            </div>
          </>
        )}
      </div>
      <p role="alert" className="text-ui-sm text-ui-error-text empty:hidden">
        {failure}
      </p>
    </div>
  );
}
