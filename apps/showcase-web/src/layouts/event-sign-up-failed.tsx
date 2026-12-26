"use client";

import { PageState } from "@/components/ui/page-state";
import { toast } from "@/components/ui/toast";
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
        type="failed"
        title="没有提交成功"
        description="填写的内容还在，请检查网络后再提交一次。"
        primary={{ label: "重新提交", onClick: () => void submit(), loading: busy }}
        secondary={{ label: "返回修改", onClick: () => !busy && onEdit() }}
      />
    </H5Middle>
  );
}
