"use client";

import { Button } from "@ui/web/button";
import { PageState } from "@ui/web/page-state";
import { toast } from "@ui/web/toast";
import { H5Middle } from "./h5-page";
import { NOT_SENT, useSubmit } from "./use-submit";

export type EventSignUpFailedProps = {
  /** 把填过的内容再交一次，成功以后由外面换页。又没成就抛出错误 */
  onRetry: () => Promise<void>;
  /** 回到表单，填过的都在 */
  onEdit: () => void;
};

/** H5 · 结果页 · 失败：点重试不用重新填 */
export function EventSignUpFailed({ onRetry, onEdit }: EventSignUpFailedProps) {
  const { status, submit } = useSubmit(async () => {
    try {
      await onRetry();
    } catch {
      // 页面和刚才一样，不说一声看不出来又试过了
      toast.error("还是没有提交成功，请稍后再试");
      return NOT_SENT;
    }
  });
  const busy = status !== "idle";
  return (
    <H5Middle>
      <PageState
        tone="error"
        title="没有提交成功"
        message="填写的内容还在，请检查网络后再提交一次。"
        actions={
          <>
            <Button loading={busy} onClick={() => void submit()}>
              重新提交
            </Button>
            <Button variant="secondary" onClick={() => !busy && onEdit()}>
              返回修改
            </Button>
          </>
        }
      />
    </H5Middle>
  );
}
