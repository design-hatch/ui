import { useState } from "react";
import { toast } from "@/components/ui/toast";
import { useLeaveGuard } from "@/components/ui/use-leave-guard";
import { LeaveReminder } from "../layouts/sign-up";
import type { SubmitResult } from "../layouts/use-submit";
import { wait } from "./fake-load";

/** 假装提交表单，几类布局的示例共用：填过内容再离开先问一声，提交时不能离开，成功后说明结果、回上一页 */
export function useSampleForm({
  changed,
  startAsking = false,
  failFirst = false,
  send = () => wait(1500),
  success,
  onBack,
}: {
  /** 填过内容没有 */
  changed: boolean;
  /** 打开时就在问要不要离开 */
  startAsking?: boolean;
  /** 第一次提交故意不成功，用来看重试 */
  failFirst?: boolean;
  /** 怎么提交，没成功就抛出错误 */
  send?: () => Promise<void>;
  /** 成功后的轻提示 */
  success: string;
  onBack: () => void;
}) {
  const [asking, setAsking] = useState(startAsking);
  const [submitting, setSubmitting] = useState(false);
  const [failing, setFailing] = useState(failFirst);
  const guard = useLeaveGuard(submitting ? "block" : changed ? "ask" : "allow");

  const submit = async (): SubmitResult => {
    setSubmitting(true);
    const sent = await send().then(
      () => true,
      () => false,
    );
    if (failing || !sent) {
      setFailing(false);
      // 不改回来，“返回”会一直被拦住
      setSubmitting(false);
      return { title: "网络不太稳定", message: "填好的内容都还在，再试一次。" };
    }
    guard.leaveBy(() => {
      onBack();
      toast.success(success);
    });
    return undefined;
  };
  const reminder = (
    <LeaveReminder
      visible={asking || guard.asking}
      onStay={() => {
        setAsking(false);
        guard.stay();
      }}
      onLeave={() => {
        setAsking(false);
        if (guard.asking) guard.leave();
        else guard.leaveBy(onBack);
      }}
    />
  );
  return { submit, reminder };
}
