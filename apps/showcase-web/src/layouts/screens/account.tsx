import { Building2, QrCode, Smartphone } from "lucide-react";
import { useState } from "react";
import { TRIAL } from "../../samples/site";
import type { SignInData } from "../account-check";
import { ForgotPassword } from "../forgot-password";
import type { Screens } from "../names";
import { ResetPassword } from "../reset-password";
import { SignIn, type SignInWay } from "../sign-in";
import { SignUp } from "../sign-up";
import type { FormErrors } from "../use-form";
import { VerifyEmail } from "../verify-email";
import { useGo, wait } from "./use-go";

const EMAIL = "name@example.com";
/** 示例里只有这一个密码、这一串验证码是对的 */
const PASSWORD = "river-2026";
const CODE = "470295";

const WAYS: SignInWay[] = [
  { label: "用手机扫码登录", icon: <QrCode />, href: "/login/scan", only: "desktop" },
  { label: "本机号码登录", icon: <Smartphone />, href: "/login/phone", only: "phone" },
  { label: "企业账号登录", icon: <Building2 />, href: "/login/work" },
];

const wrongPassword = (left: number) =>
  left > 0
    ? `密码不对，还可以再试 ${left} 次`
    : "试错太多次，请 15 分钟后再来，或者点“忘记密码”重设";

function SignInScreen({ email, errors }: { email?: string; errors?: FormErrors<SignInData> }) {
  const go = useGo();
  const [left, setLeft] = useState(errors ? 3 : 4);
  return (
    <SignIn
      email={email}
      errors={errors}
      onSignIn={async ({ password }) => {
        await wait();
        if (password === PASSWORD && left >= 0) return go("响应式_首页");
        setLeft(left - 1);
        return { password: wrongPassword(left) };
      }}
      forgotHref="/forgot-password"
      signUpHref="/sign-up"
      ways={WAYS}
    />
  );
}

function SignUpScreen() {
  const go = useGo();
  return (
    <SignUp
      description={`${TRIAL}。`}
      termsHref="/layout/法律_服务条款"
      privacyHref="/layout/法律_隐私政策"
      signInHref="/login"
      onSignUp={async ({ email }) => {
        await wait();
        if (email === EMAIL) return { email: "这个邮箱注册过了，可以直接登录" };
        go("账号_注册 · 验证邮箱");
      }}
    />
  );
}

function VerifyEmailScreen() {
  const go = useGo();
  return (
    <VerifyEmail
      email={EMAIL}
      validFor="10 分钟"
      changeHref="/sign-up"
      resendIn={58}
      onVerify={async (code) => {
        await wait();
        if (code !== CODE) return "验证码不对，请重新输入";
        go("响应式_首页");
      }}
      onResend={wait}
    />
  );
}

function ResetPasswordScreen() {
  const go = useGo();
  return (
    <ResetPassword
      email={EMAIL}
      onSave={async () => {
        await wait();
        go("响应式_首页");
      }}
    />
  );
}

const forgotPassword = (sentTo?: string) => (
  <ForgotPassword
    validFor="30 分钟"
    sentTo={sentTo}
    signInHref="/login"
    onSend={async ({ email }) => {
      await wait();
      if (email.startsWith("often")) return "发得太频繁了，请一分钟后再试";
    }}
  />
);

/** 登录、注册和找回密码 */
export const ACCOUNT = {
  账号_登录: () => <SignInScreen />,
  "账号_登录 · 密码不对": () => (
    <SignInScreen email={EMAIL} errors={{ password: wrongPassword(4) }} />
  ),
  账号_注册: () => <SignUpScreen />,
  "账号_注册 · 验证邮箱": () => <VerifyEmailScreen />,
  账号_找回密码: () => forgotPassword(),
  "账号_找回密码 · 已发送": () => forgotPassword(EMAIL),
  "账号_找回密码 · 设新密码": () => <ResetPasswordScreen />,
} satisfies Screens;
