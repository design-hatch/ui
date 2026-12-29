import {
  AppleAuthenticationButton,
  AppleAuthenticationButtonStyle,
  AppleAuthenticationButtonType,
} from "expo-apple-authentication";
import { Platform, View } from "react-native";
import { TabBar } from "@/components/ui/tab-bar";
import { toast } from "@/components/ui/toast";
import { soon } from "../../soon";
import { LoginPage, type LoginPageProps } from "../login";
import { LoginMethodsPage } from "../login-methods";
import type { Screens } from "../names";
import { NewPasswordPage } from "../new-password";
import { PhoneLoginPage } from "../phone-login";
import { RegisterPage } from "../register";
import { LONG_WAIT, wait } from "../sample-load";
import { SignedOutPage } from "../signed-out";
import { TABS } from "../tabs";
import { VerifyCodePage } from "../verify-code";

/** 能登录成功的邮箱、密码和验证码。填别的，看得到没成功的样子 */
const EMAIL = "name@example.com";
const PASSWORD = "sample2026";
const CODE = "470369";
const WRONG = "邮箱或密码不对，请检查后重试";

export const AREAS = [
  { value: "+86", label: "中国大陆 +86" },
  { value: "+852", label: "中国香港 +852" },
  { value: "+853", label: "中国澳门 +853" },
  { value: "+886", label: "中国台湾 +886" },
  { value: "+65", label: "新加坡 +65" },
];

export const ACCOUNT: Screens<"账号"> = {
  账号_登录: ({ onBack }) => <Login onBack={onBack} />,
  "账号_登录 · 键盘弹起": ({ onBack }) => (
    <Login onBack={onBack} startTyping initialForm={{ email: "name@exam", password: "" }} />
  ),
  "账号_登录 · 出错": ({ onBack }) => (
    <Login
      onBack={onBack}
      initialForm={{ email: EMAIL, password: "sample2025" }}
      initialFailure={WRONG}
    />
  ),
  账号_注册: ({ onBack }) => (
    <RegisterPage
      onBack={onBack}
      onSubmit={async ({ email }) => {
        await wait(1500);
        if (email.trim() === EMAIL) return "这个邮箱已经注册过，可以直接登录";
        soon();
        onBack();
      }}
      onOpenAgreement={soon}
      onLogin={soon}
    />
  ),
  账号_输入验证码: ({ onBack }) => (
    <VerifyCodePage
      target={EMAIL}
      change={{ label: "换一个邮箱", onPress: onBack }}
      initialCode={CODE.slice(0, 3)}
      initialSeconds={58}
      onBack={onBack}
      onSubmit={async (code) => {
        await wait(1000);
        if (code !== CODE) return "验证码不对，请检查后重新输入";
        // “验证通过”停一下再走
        setTimeout(onBack, 1000);
      }}
      onResend={() => wait(1000).then(() => undefined)}
    />
  ),
  "账号_设置新密码 · 提交中": ({ onBack }) => (
    <NewPasswordPage
      initialPassword={PASSWORD}
      startSubmitting
      onBack={onBack}
      onSubmit={async () => {
        await wait(LONG_WAIT);
        toast.success("新密码已保存，已登录");
        onBack();
      }}
    />
  ),
  账号_未登录: () => (
    <View className="flex-1">
      <SignedOutPage onScan={soon} onSettings={soon} onLogin={soon} onOpen={soon} />
      <TabBar
        // 没登录就没有未读消息
        items={TABS.map((tab) => ({ ...tab, unread: undefined }))}
        value="me"
        onValueChange={soon}
        className="absolute inset-x-0 bottom-0"
      />
    </View>
  ),
  账号_选登录方式: ({ onBack }) => (
    <LoginMethodsPage
      appName="应用名称"
      onClose={onBack}
      onOpenAgreement={soon}
      onPhone={soon}
      onWechat={async () => {
        await wait(1500);
        return "没有打开微信，请重试";
      }}
      onEmail={soon}
      onApple={async () => {
        soon();
      }}
      AppleButton={Platform.OS === "ios" ? AppleButton : undefined}
    />
  ),
  账号_手机号登录: ({ onBack }) => (
    <PhoneLoginPage
      areas={AREAS}
      initialForm={{ area: "+86", phone: "138 0000 0000", code: "" }}
      onBack={onBack}
      onSendCode={() => wait(1000).then(() => undefined)}
      onSubmit={async ({ code }) => {
        await wait(1500);
        if (code !== CODE) return "验证码不对，请检查后重新输入";
        onBack();
      }}
      onOpenAgreement={soon}
      onNoCode={soon}
      onUsePassword={soon}
      onWechat={soon}
      onEmail={soon}
    />
  ),
};

function Login(
  props: Pick<LoginPageProps, "onBack" | "initialForm" | "startTyping" | "initialFailure">,
) {
  return (
    <LoginPage
      {...props}
      onSubmit={async ({ email, password }) => {
        await wait(1500);
        if (email.trim() !== EMAIL || password !== PASSWORD) return WRONG;
        props.onBack();
      }}
      onForgot={soon}
      onUseCode={soon}
      onRegister={soon}
    />
  );
}

/** 系统按钮上下各空出这么多没画满，见 demos/basic/social-login-button.tsx */
const APPLE_INSET = 4 / 3;

/** Apple 登录用系统提供的按钮，标志和文字都由系统画。这里只看样子，点了不会登录 */
export function AppleButton({ onPress }: { onPress: () => void }) {
  return (
    <View className="rounded-ui-full bg-white shadow-ui-sm">
      <AppleAuthenticationButton
        buttonType={AppleAuthenticationButtonType.SIGN_IN}
        buttonStyle={AppleAuthenticationButtonStyle.WHITE}
        cornerRadius={28}
        style={{ height: 56 + APPLE_INSET * 2, marginVertical: -APPLE_INSET }}
        onPress={onPress}
      />
    </View>
  );
}
