import { useRef, useState } from "react";
import { Banner } from "@ui/admin/banner";
import { Dialog, DialogClose, DialogSubmit } from "@ui/admin/dialog";
import { Radio, RadioGroup } from "@ui/admin/radio";
import { TextArea } from "@ui/admin/text-area";
import type { Rejection, RejectTo } from "./approval-progress.ts";
import { attempt, type Request } from "./attempt";
import { atMost, need, type Rules } from "./form-check.ts";
import { useLeaveGuard } from "./leave-dialog";
import { FormField, useForm } from "./use-form";

const MAX = 200;
const RULES: Rules<Rejection> = {
  reason: (reason) => need("请写明原因")(reason) ?? atMost(reason, MAX, "原因"),
};

/** 对方会收到什么、接下来能做什么，跟着“退回到”变 */
const AFTER: Readonly<Record<RejectTo, string>> = {
  applicant: "会收到通知，可以修改后重新提交。",
  end: "会收到通知，这个申请不能再修改和提交。",
};

/** 拒绝一个申请：必须写原因，再选退回给谁。审批页、待审批列表、待办和消息里的“拒绝”都用它 */
export function RejectDialog({
  target,
  reason = "",
  onClose,
  onReject,
  focusAfterReject,
}: {
  /** 正在拒绝哪一个，by 是申请人。没有时对话框是关着的 */
  target: { by: string } | undefined;
  /** 打开时就写好的原因，例如在前一步写过的意见 */
  reason?: string;
  onClose: () => void;
  /** 没成功时返回原因，写在对话框里 */
  onReject: Request<[rejection: Rejection]>;
  /** 拒绝以后，打开它的按钮多半就没了，焦点放到哪里。取消时仍然回到按钮上 */
  focusAfterReject: () => HTMLElement | null | undefined;
}) {
  const form = useForm<Rejection>({ initial: { reason, to: "applicant" }, rules: RULES });
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();
  /** 离开的动画播完之前，里面还写着刚才那个人 */
  const [by, setBy] = useState(target?.by ?? "");
  const rejected = useRef(false);

  // 每次打开都重新来过，不留着上次写的和上次的错误
  const [opened, setOpened] = useState(target !== undefined);
  if (opened !== (target !== undefined)) {
    setOpened(target !== undefined);
    if (target) {
      setBy(target.by);
      setProblem(undefined);
      form.reset({ reason, to: "applicant" });
    }
  }

  const { leave, submitting, guard } = useLeaveGuard(form.values.reason.trim() !== "", onClose, {
    title: "放弃写好的原因？",
    message: "还没有拒绝，关闭后写好的原因会丢失。",
    stay: "继续填写",
  });
  const submit = async () => {
    if (busy) return false;
    setProblem(undefined);
    if (!form.check()) return false;
    const { reason, to } = form.values;
    setBusy(true);
    const failure = await attempt(() => onReject({ reason: reason.trim(), to }));
    setBusy(false);
    if (failure) {
      setProblem(failure);
      return false;
    }
    rejected.current = true;
  };

  return (
    <Dialog
      open={target !== undefined}
      onOpenChange={leave}
      title="拒绝这个申请"
      busy={busy}
      onSubmit={submitting(submit)}
      focusAfterClose={() => {
        const done = rejected.current;
        rejected.current = false;
        return done ? focusAfterReject() : undefined;
      }}
      actions={
        <>
          <DialogClose>取消</DialogClose>
          <DialogSubmit variant="danger-solid">拒绝</DialogSubmit>
        </>
      }
    >
      {problem && (
        <Banner
          tone="error"
          title={`没有拒绝成功：${problem}`}
          onClose={() => setProblem(undefined)}
        />
      )}
      <FormField form={form} name="reason" label="原因" required>
        <TextArea
          value={form.values.reason}
          onValueChange={(next) => form.set({ reason: next })}
          max={MAX}
          readOnly={busy}
        />
      </FormField>
      <FormField form={form} name="to" label="退回到" required>
        <RadioGroup
          layout="horizontal"
          value={form.values.to}
          onValueChange={(to) => form.set({ to })}
          disabled={busy}
        >
          <Radio value="applicant">申请人</Radio>
          <Radio value="end">结束流程</Radio>
        </RadioGroup>
      </FormField>
      <p aria-live="polite" className="text-ui-sm text-ui-text-secondary">
        {by}
        {AFTER[form.values.to]}
      </p>
      {guard}
    </Dialog>
  );
}
