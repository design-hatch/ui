"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { type Submit, useSubmit } from "../use-submit";

/** 列表下面的“再看几条”。新的内容由外面接在后面，全部看完以后换成一句话 */
export function MoreButton({
  label,
  more,
  onMore,
}: {
  label: string;
  /** 后面还有没有 */
  more: boolean;
  /** 去取下一批，取到并接上以后再结束。没取到时返回原因 */
  onMore: Submit;
}) {
  const { status, failure, submit } = useSubmit(onMore);
  const end = useRef<HTMLParagraphElement>(null);
  const ended = !more && status === "done";
  useEffect(() => {
    // 刚才点的按钮没了，把焦点接住，不然键盘会回到页面开头
    if (ended && document.activeElement === document.body)
      end.current?.focus({ preventScroll: true });
  }, [ended]);

  // 一开始就没有更多的，什么都不显示
  if (!more && status === "idle") return null;
  if (!more)
    return (
      <p ref={end} tabIndex={-1} className="text-ui-md text-ui-text-secondary outline-none">
        已经是全部了
      </p>
    );
  return (
    <div className="relative flex w-full flex-col items-center gap-3">
      <Button
        variant="elevated"
        loading={status === "busy"}
        onClick={() => void submit()}
        className="w-full ui-tablet:w-auto"
      >
        {label}
      </Button>
      {/* 新的内容接在按钮前面，焦点没有动，读屏靠它知道取到了 */}
      <p role="status" className="sr-only">
        {status === "done" && "已经接在后面"}
      </p>
      <p role="alert" className="text-ui-sm text-ui-error-text empty:hidden">
        {failure}
      </p>
    </div>
  );
}
