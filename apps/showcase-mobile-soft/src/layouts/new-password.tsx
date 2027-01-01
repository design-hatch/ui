import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { Button } from "@ui/mobile-soft/button";
import { PasswordField } from "@ui/mobile-soft/password-field";
import type { FieldRef } from "@ui/mobile-soft/text-field";
import { AccountFrame, checkPassword, FailureBanner, PASSWORD_RULE } from "./account-frame";
import { type Outcome, useAttempt } from "./attempt";

/** 设计稿“账号_设置新密码 · 提交中”。成功后直接登录，不让用户再输一遍 */
export function NewPasswordPage({
  initialPassword = "",
  startSubmitting = false,
  onBack,
  onSubmit,
}: {
  initialPassword?: string;
  /** 一打开就提交 initialPassword */
  startSubmitting?: boolean;
  onBack: () => void;
  /** 成功以后由外面离开这一页 */
  onSubmit: (password: string) => Outcome;
}) {
  const [password, setPassword] = useState(initialPassword);
  const [again, setAgain] = useState(initialPassword);
  const [checked, setChecked] = useState(false);
  const { busy, failure, clear, submit } = useAttempt({ busy: startSubmitting });
  const second = useRef<FieldRef>(null);

  const error = checkPassword(password);
  const mismatch = again === password ? undefined : "两次输入的密码不一样";
  const send = () => submit(() => onSubmit(password), "没有保存成功，请检查网络后重试");
  const save = (typedAgain: string) => {
    setChecked(true);
    if (busy || error || typedAgain !== password) return;
    void send();
  };
  useEffect(() => {
    if (startSubmitting) void send();
    // 只在打开时提交一次
  }, []);
  const change = (set: (value: string) => void) => (value: string) => {
    if (busy) return;
    set(value);
    clear();
  };

  return (
    <AccountFrame title="设置新密码" onBack={onBack}>
      <View className="px-4 pt-2">
        <FailureBanner failure={failure} />
        <View className="gap-4">
          <PasswordField
            label="新密码"
            helper={PASSWORD_RULE}
            value={password}
            onChangeText={change(setPassword)}
            error={checked ? error : undefined}
            autoComplete="new-password"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => second.current?.focus()}
          />
          <PasswordField
            ref={second}
            label="再输入一次"
            value={again}
            onChangeText={change(setAgain)}
            error={checked ? mismatch : undefined}
            autoComplete="new-password"
            returnKeyType="done"
            // 打得快时，提交比改字先到，所以用事件里的文字
            onSubmitEditing={({ nativeEvent }) => save(nativeEvent.text)}
          />
          <Button
            size="xl"
            label={busy ? "正在保存" : "保存"}
            status={busy ? "loading" : "idle"}
            onPress={() => save(again)}
            className="mt-2"
          />
        </View>
      </View>
    </AccountFrame>
  );
}
