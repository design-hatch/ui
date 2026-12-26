import { useEffect, useRef, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { OtpField } from "@/components/ui/otp-field";
import { toast } from "@/components/ui/toast";
import { AccountTitle } from "./account-frame";
import { maskEmail } from "./email";
import { useCountdown } from "./use-countdown";
import { NOT_SENT, type Submit, useSubmit } from "./use-submit";

const LENGTH = 6;
/** 隔多久才能重发，单位秒 */
const WAIT = 60;

/** 找回密码第二步：输入验证码，填满 6 位自动提交 */
export function VerifyCode({
  email,
  initialCode = "",
  initialWait = WAIT,
  onSubmit,
  onResend,
}: {
  /** 发到哪个邮箱，显示时中间几位隐藏 */
  email: string;
  initialCode?: string;
  /** 打开时还要等几秒才能重发 */
  initialWait?: number;
  onSubmit: Submit<string>;
  onResend: Submit;
}) {
  const [code, setCode] = useState(initialCode);
  /** 没填满就提交了。接着填以后就不再提醒 */
  const [incomplete, setIncomplete] = useState(false);
  const [until, setUntil] = useState(() => Date.now() + initialWait * 1000);
  const seconds = useCountdown(until);
  const form = useRef<HTMLFormElement>(null);
  const check = useSubmit(onSubmit);
  const resend = useSubmit(onResend);
  const focusSlot = (index: number) => form.current?.querySelectorAll("input")[index]?.focus();
  // 不对就清空，从第一格重新输：留着旧的六位，再填满时不会自动提交。没连上接口的留着，点“继续”再试
  useEffect(() => {
    if (check.failures === 0 || check.failure === NOT_SENT) return;
    setCode("");
    focusSlot(0);
    // 只看又失败了一次没有。点“重新发送”会清掉原因，那时已经填的不动
  }, [check.failures]);

  // 校验和重发错开：旧的验证码还在校验时重发，或者反过来，结果对不上
  const checking = check.status !== "idle";
  const resending = resend.status === "busy";
  const rejected = check.status === "idle" && check.failure !== undefined && code === "";
  const problem = incomplete
    ? `请输入完整的 ${LENGTH} 位验证码`
    : (check.failure ?? resend.failure);

  return (
    <>
      <AccountTitle
        title="输入验证码"
        description={`已发送到 ${maskEmail(email)}，10 分钟内有效。`}
      />
      {problem && <Banner key={check.failures + resend.failures} tone="error" title={problem} />}
      <form
        ref={form}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (code.length === LENGTH) return void check.submit(code);
          setIncomplete(true);
          focusSlot(code.length);
        }}
        className="flex flex-col gap-6"
      >
        <OtpField
          length={LENGTH}
          value={code}
          onValueChange={(next) => {
            setCode(next);
            setIncomplete(false);
          }}
          onComplete={check.submit}
          readOnly={checking || resending}
          autoFocus
          error={incomplete || rejected}
        />
        <Button type="submit" size="lg" loading={checking} disabled={resending}>
          继续
        </Button>
      </form>
      <div className="flex justify-center gap-1 text-ui-md text-ui-text-secondary">
        没有收到？
        {seconds > 0 ? (
          <span className="font-ui-number">{seconds} 秒后可以重发</span>
        ) : (
          <Button
            type="button"
            variant="ghost"
            flush
            loading={resending}
            disabled={checking}
            // 按钮比文字高，不把这一行撑开
            className="-my-1.5"
            onClick={async () => {
              // 上面只写最近一次的原因
              check.reset();
              resend.reset();
              setIncomplete(false);
              if (!(await resend.submit())) return;
              resend.reset();
              setCode("");
              setUntil(Date.now() + WAIT * 1000);
              toast.success("验证码已重新发送");
              // 这个按钮换成了倒计时，焦点去第一格等着输新的
              focusSlot(0);
            }}
          >
            重新发送
          </Button>
        )}
      </div>
    </>
  );
}
