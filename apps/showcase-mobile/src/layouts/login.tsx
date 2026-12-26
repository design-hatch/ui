import { useRef, useState } from "react";
import { View } from "react-native";
import { Button } from "@/components/ui/button";
import type { FieldRef } from "@/components/ui/field";
import { Link } from "@/components/ui/link";
import { PasswordField } from "@/components/ui/password-field";
import { TextField } from "@/components/ui/text-field";
import { AccountFrame, checkEmail, FailureBanner, LinkPair, SwitchLine } from "./account-frame";
import { type Outcome, useAttempt } from "./attempt";

export type LoginForm = { email: string; password: string };

export type LoginPageProps = {
  /** 打开时填好的内容，例如上次用过的邮箱 */
  initialForm?: LoginForm;
  /** 打开就弹出键盘，从邮箱开始填 */
  startTyping?: boolean;
  /** 打开时已经没成功过一次 */
  initialFailure?: string;
  onBack: () => void;
  /** 成功以后由外面离开这一页。只说邮箱或密码不对，不要指明是哪一个 */
  onSubmit: (form: LoginForm) => Outcome;
  onForgot: () => void;
  onUseCode: () => void;
  onRegister: () => void;
};

/** 设计稿“账号”：登录、登录 · 键盘弹起、登录 · 出错 */
export function LoginPage({
  initialForm = { email: "", password: "" },
  startTyping = false,
  initialFailure,
  onBack,
  onSubmit,
  onForgot,
  onUseCode,
  onRegister,
}: LoginPageProps) {
  const [form, setForm] = useState(initialForm);
  const [checked, setChecked] = useState(false);
  const { busy, failure, clear, submit } = useAttempt({ failure: initialFailure });
  const password = useRef<FieldRef>(null);

  // 登录时不检查密码够不够长：规则可能改过，老密码不一定符合
  const errors = {
    email: checkEmail(form.email),
    password: form.password === "" ? "请填写密码" : undefined,
  };
  const shown: Partial<typeof errors> = checked ? errors : {};
  const change = (patch: Partial<LoginForm>) => {
    // 正在提交时，填好的内容不变
    if (busy) return;
    setForm({ ...form, ...patch });
    clear();
  };
  const login = ({ email, password }: LoginForm) => {
    setChecked(true);
    if (busy || checkEmail(email) || password === "") return;
    void submit(() => onSubmit({ email, password }), "没有登录成功，请检查网络后重试");
  };

  return (
    <AccountFrame
      title="登录"
      onBack={onBack}
      footer={<SwitchLine question="还没有账号？" label="注册" onPress={onRegister} />}
    >
      <View className="px-4 pt-2">
        <FailureBanner failure={failure} />
        <View className="gap-4">
          <TextField
            label="邮箱"
            value={form.email}
            onChangeText={(email) => change({ email })}
            error={shown.email}
            autoFocus={startTyping}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            keyboardType="email-address"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => password.current?.focus()}
          />
          <PasswordField
            ref={password}
            label="密码"
            value={form.password}
            onChangeText={(value) => change({ password: value })}
            error={shown.password}
            returnKeyType="go"
            // 打得快时，提交比改字先到，所以用事件里的文字
            onSubmitEditing={({ nativeEvent }) => login({ ...form, password: nativeEvent.text })}
          />
          <View className="gap-1 pt-2">
            <Button
              size="xl"
              label={busy ? "正在登录" : "登录"}
              status={busy ? "loading" : "idle"}
              onPress={() => login(form)}
            />
            <LinkPair>
              <Link size="md" label="忘记密码？" onPress={onForgot} />
              <Link size="md" label="用验证码登录" onPress={onUseCode} />
            </LinkPair>
          </View>
        </View>
      </View>
    </AccountFrame>
  );
}
