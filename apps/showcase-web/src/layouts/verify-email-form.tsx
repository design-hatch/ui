"use client";

import { useEffect, useRef, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { cx, focusRing } from "@/components/ui/lib";
import { OtpField } from "@/components/ui/otp-field";
import { toast } from "@/components/ui/toast";
import { useCountdown } from "./use-countdown";
import { type Submit, useReady, useReturn, useSubmit } from "./use-submit";

const LENGTH = 6;

export type VerifyEmailFormProps = {
  /** 打开时还要等几秒才能重新发送 */
  resendIn?: number;
  /** 交给接口，收到的是 6 位数字，成功以后由项目换页。不对时返回原因，写在验证码下面 */
  onVerify: Submit<string>;
  onResend: Submit;
};

/** 重新发送以后，隔多久才能再发一次，单位秒 */
const WAIT = 60;

/** 填满 6 位自动提交。不对就清空，从第一格重新输 */
export function VerifyEmailForm({ resendIn = WAIT, onVerify, onResend }: VerifyEmailFormProps) {
  const ready = useReady();
  const [code, setCode] = useState("");
  /** 写在验证码下面的原因。接着填就消失 */
  const [wrong, setWrong] = useState<string>();
  /** 第几次要从该填的那一格重新填 */
  const [round, setRound] = useState(0);
  const [left, restart] = useCountdown(resendIn);
  const box = useRef<{ focus: () => void }>(null);
  // 等格子清空、能改了，再移焦点
  useEffect(() => {
    if (round > 0) box.current?.focus();
  }, [round]);

  const refill = (reason?: string) => {
    setWrong(reason);
    setRound((count) => count + 1);
  };
  const verify = useSubmit<string, { reason: string }>(async (digits) => {
    const reason = await onVerify(digits);
    return reason ? { reason } : undefined;
  });
  const resend = useSubmit(async () => {
    const reason = await onResend();
    if (reason) return reason;
    toast.success("验证码已重新发送");
    restart(WAIT);
    setCode("");
    refill();
  });
  useReturn(verify.status === "done", () => {
    setCode("");
    verify.restart();
  });
  const checking = verify.status !== "idle";
  const resending = resend.status === "busy";
  const failure = verify.failure ?? resend.failure;

  return (
    <form
      method="post"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        if (checking || resending) return;
        verify.clear();
        resend.clear();
        if (code.length < LENGTH) return refill(`还没填满 ${LENGTH} 位`);
        const refused = await verify.submit(code);
        if (!refused) return;
        // 留着旧的 6 位，改一位不会自动提交
        setCode("");
        refill(refused.reason);
      }}
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col gap-1.5">
        <OtpField
          ref={box}
          on="auto"
          name="code"
          length={LENGTH}
          value={code}
          onValueChange={(next) => {
            setCode(next);
            if (next) setWrong(undefined);
          }}
          readOnly={checking || resending}
          error={wrong}
          autoFocus
          required
        />
        <p className="text-ui-sm text-ui-text-secondary">
          {checking ? (
            "正在验证"
          ) : left > 0 ? (
            `${left} 秒后可重新发送`
          ) : (
            <button
              type="button"
              aria-disabled={resending || undefined}
              onClick={() => {
                verify.clear();
                setWrong(undefined);
                void resend.submit();
              }}
              className={cx(
                // 点按的范围往外扩到 44
                "relative rounded-ui-xs font-medium text-ui-brand-text underline underline-offset-4 after:absolute after:-inset-x-2 after:-inset-y-3 hover:decoration-2",
                focusRing,
              )}
            >
              {resending ? "正在发送" : "重新发送"}
            </button>
          )}
        </p>
      </div>
      {failure && <Banner tone="error" title={failure} permanent />}
      <Button
        // 脚本接上之前先不提交，不然验证码会跑到网址里
        type={ready ? "submit" : "button"}
        size="xl"
        loading={checking}
        disabled={resending}
      >
        继续
      </Button>
    </form>
  );
}
