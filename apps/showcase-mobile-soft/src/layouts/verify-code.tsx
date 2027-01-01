import { useState } from "react";
import { Keyboard, View } from "react-native";
import { Link } from "@ui/mobile-soft/link";
import { OtpField } from "@ui/mobile-soft/otp-field";
import { Text } from "@ui/mobile-soft/text";
import { AccountFrame } from "./account-frame";
import { useCountdown } from "./use-countdown";
import { attempt, type Outcome } from "./attempt";

const LENGTH = 6;
/** 重新发送以后，隔多少秒才能再发 */
const INTERVAL = 60;

export type VerifyCodePageProps = {
  /** 发到了哪里，例如 name@example.com、138****5678 */
  target: string;
  /** 填错了地址时换一个，例如“换一个邮箱”。不能换就不传 */
  change?: { label: string; onPress: () => void };
  /** 打开时已经填好的几位。填满了就当作已经通过 */
  initialCode?: string;
  /** 打开时还有几秒才能重新发送 */
  initialSeconds?: number;
  onBack: () => void;
  /** 填满就自动提交，成功以后由外面接着往下走 */
  onSubmit: (code: string) => Outcome;
  onResend: () => Outcome;
};

/** 设计稿“账号_输入验证码”。进入页面就弹出数字键盘，不放按钮 */
export function VerifyCodePage({
  target,
  change,
  initialCode = "",
  initialSeconds = INTERVAL,
  onBack,
  onSubmit,
  onResend,
}: VerifyCodePageProps) {
  const [code, setCode] = useState(initialCode);
  const [status, setStatus] = useState<"idle" | "checking" | "passed">(
    initialCode.length === LENGTH ? "passed" : "idle",
  );
  const [failure, setFailure] = useState<string>();
  const [sending, setSending] = useState(false);
  const { left, start } = useCountdown(initialSeconds);

  const check = async (full: string) => {
    setStatus("checking");
    const reason = await attempt(() => onSubmit(full), "没有验证成功，请检查网络后重试");
    setFailure(reason);
    setStatus(reason === undefined ? "passed" : "idle");
    if (reason === undefined) Keyboard.dismiss();
  };
  const resend = async () => {
    setSending(true);
    const reason = await attempt(onResend, "没有发送成功，请检查网络后重试");
    setSending(false);
    setFailure(reason);
    if (reason !== undefined) return;
    // 旧的验证码已经没用了
    setCode("");
    start(INTERVAL);
  };

  const helper =
    status === "checking"
      ? "正在验证"
      : status === "passed"
        ? "验证通过"
        : sending
          ? "正在发送"
          : left > 0
            ? `${left} 秒后可重新发送`
            : undefined;
  return (
    <AccountFrame title="输入验证码" onBack={onBack}>
      <View className="gap-6 px-4 pt-2">
        <View className="items-start gap-1">
          <Text className="text-soft-lg text-soft-text-secondary">
            {`${LENGTH} 位验证码已发送到 ${target}`}
          </Text>
          {change && <Link size="md" label={change.label} onPress={change.onPress} />}
        </View>
        <View className="gap-1.5">
          <OtpField
            length={LENGTH}
            value={code}
            onChangeText={(value) => {
              // 正在验证和已经通过时，填好的内容不变
              if (status !== "idle") return;
              setCode(value);
              setFailure(undefined);
            }}
            onComplete={(full) => status === "idle" && check(full)}
            helper={helper}
            error={failure}
            autoFocus={status !== "passed"}
          />
          {left === 0 && status === "idle" && !sending && (
            <Link size="md" label="重新发送" onPress={resend} className="self-start" />
          )}
        </View>
      </View>
    </AccountFrame>
  );
}
