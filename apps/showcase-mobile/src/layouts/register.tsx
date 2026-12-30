import { useRef, useState } from "react";
import { View } from "react-native";
import { Button } from "@ui/mobile-soft/button";
import type { FieldRef } from "@ui/mobile-soft/field";
import { PasswordField } from "@ui/mobile-soft/password-field";
import { TextField } from "@ui/mobile-soft/text-field";
import {
  AccountFrame,
  AgreementRow,
  checkEmail,
  checkPassword,
  FailureBanner,
  PASSWORD_RULE,
  SwitchLine,
} from "./account-frame";
import type { LoginForm } from "./login";
import type { Agreement } from "./onboarding";
import { type Outcome, useAttempt } from "./attempt";

/** 设计稿“账号_注册”：只问必需的信息 */
export function RegisterPage({
  initialAgreed = false,
  onBack,
  onSubmit,
  onOpenAgreement,
  onLogin,
}: {
  /** 打开时已经勾上同意。只在刚刚在别的页面勾过时传，平时默认不勾 */
  initialAgreed?: boolean;
  onBack: () => void;
  /** 成功以后由外面离开这一页，例如去输入验证码 */
  onSubmit: (form: LoginForm) => Outcome;
  onOpenAgreement: (agreement: Agreement) => void;
  onLogin: () => void;
}) {
  const [form, setForm] = useState<LoginForm>({ email: "", password: "" });
  const [agreed, setAgreed] = useState(initialAgreed);
  // 离开输入框后才检查，点过“注册”就全部检查
  const [left, setLeft] = useState({ email: false, password: false });
  const [checked, setChecked] = useState(false);
  const { busy, failure, clear, submit } = useAttempt();
  const password = useRef<FieldRef>(null);

  const errors = { email: checkEmail(form.email), password: checkPassword(form.password) };
  const shown = (key: keyof LoginForm) =>
    checked || (left[key] && form[key] !== "") ? errors[key] : undefined;
  const change = (patch: Partial<LoginForm>) => {
    if (busy) return;
    setForm({ ...form, ...patch });
    clear();
  };
  const register = () => {
    setChecked(true);
    if (busy || errors.email || errors.password || !agreed) return;
    void submit(() => onSubmit(form), "没有注册成功，请检查网络后重试");
  };

  return (
    <AccountFrame
      title="创建账号"
      onBack={onBack}
      footer={<SwitchLine question="已有账号？" label="登录" onPress={onLogin} />}
    >
      <View className="px-4 pt-2">
        <FailureBanner failure={failure} />
        <View className="gap-4">
          <TextField
            label="邮箱"
            value={form.email}
            onChangeText={(email) => change({ email })}
            onBlur={() => setLeft({ ...left, email: true })}
            error={shown("email")}
            ok={left.email && errors.email === undefined}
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
            helper={PASSWORD_RULE}
            value={form.password}
            onChangeText={(value) => change({ password: value })}
            onBlur={() => setLeft({ ...left, password: true })}
            error={shown("password")}
            autoComplete="new-password"
            returnKeyType="done"
          />
          <AgreementRow
            agreed={agreed}
            onChange={setAgreed}
            missing={checked && !agreed}
            onOpen={onOpenAgreement}
          />
          <Button
            size="xl"
            label={busy ? "正在注册" : "注册"}
            status={busy ? "loading" : "idle"}
            onPress={register}
            className="mt-2"
          />
        </View>
      </View>
    </AccountFrame>
  );
}
