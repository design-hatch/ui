import { useLocation } from "@tanstack/react-router";
import { Building2, Store } from "lucide-react";
import { type ReactNode, useRef } from "react";
import { toast } from "@/components/ui/toast";
import { renderLink } from "../../render-link";
import { AccountFrame } from "../account-frame";
import { ChooseOrg, type JoinedOrg } from "../choose-org";
import { ForgotPassword } from "../forgot-password";
import { layoutHref, type Screens } from "../names";
import { SetPassword } from "../set-password";
import { SignIn, type SignInForm } from "../sign-in";
import { VerifyCode } from "../verify-code";
import { HOME } from "./home";
import { useGo } from "./use-go";
import { wait } from "./wait";

declare module "@tanstack/react-router" {
  interface HistoryState {
    /** 正在给哪个邮箱找回密码。没有时是单独打开的，停在设计稿画的样子 */
    recovering?: string;
  }
}

const EMAIL = "zhangsan@example.com";

const JOINED: readonly JoinedOrg[] = [
  { id: "one", name: "组织一", members: 128, last: true },
  { id: "two", name: "组织二", members: 36, icon: Building2 },
  { id: "three", name: "组织三", members: 8, icon: Store },
];

const notYet = () => toast.text("这里还没做");
const LINKS = ["服务条款", "隐私政策", "帮助"].map((label) => ({ label, onClick: notYet }));

const inAccount = (page: ReactNode) => (
  <AccountFrame product="产品名称" links={LINKS}>
    {page}
  </AccountFrame>
);

/** 示例里不对的密码。不足 8 位的也算不对，其他的都能登录 */
const FAILED: SignInForm = { email: EMAIL, password: "Wrong-2468", remember: true };
const failure = (left: number) =>
  left > 0
    ? `邮箱或密码不对，还可以试 ${left} 次`
    : "试错的次数太多了，请 15 分钟后再登录，或者找回密码";

function SignInScreen({ failed = false }: { failed?: boolean }) {
  const go = useGo();
  const left = useRef(failed ? 3 : 4);
  return inAccount(
    <SignIn
      {...(failed && { initialForm: FAILED, initialFailure: failure(3) })}
      onSubmit={async ({ password }) => {
        await wait();
        if (left.current > 0 && password.length >= 8 && password !== FAILED.password) {
          // 只加入了一个组织的，不用选
          go(JOINED.length > 1 ? "账号_选择组织" : HOME);
          return;
        }
        left.current = Math.max(0, left.current - 1);
        return failure(left.current);
      }}
      onSingleSignOn={notYet}
      forgotHref={layoutHref("账号_找回密码")}
      renderLink={renderLink}
    />,
  );
}

function ForgotPasswordScreen() {
  const go = useGo();
  return inAccount(
    <ForgotPassword
      onSubmit={async (email) => {
        await wait();
        go("账号_输入验证码", { recovering: email });
        return undefined;
      }}
      signInHref={layoutHref("账号_登录")}
      renderLink={renderLink}
    />,
  );
}

const useRecovering = () => useLocation({ select: ({ state }) => state.recovering });

function VerifyCodeScreen() {
  const go = useGo();
  const recovering = useRecovering();
  return inAccount(
    <VerifyCode
      email={recovering ?? EMAIL}
      {...(!recovering && { initialCode: "470", initialWait: 48 })}
      onSubmit={async (code) => {
        await wait();
        // 示例里只有 000000 不对
        if (code === "000000") return "验证码不对，请重新输入";
        go("账号_设置新密码", { recovering });
      }}
      onResend={async () => {
        await wait();
        return undefined;
      }}
    />,
  );
}

function SetPasswordScreen() {
  const go = useGo();
  const recovering = useRecovering();
  return inAccount(
    <SetPassword
      email={recovering ?? EMAIL}
      initialPassword={recovering ? "" : "Sunny-2468"}
      onSubmit={async () => {
        await wait();
        go(HOME);
        return undefined;
      }}
    />,
  );
}

function ChooseOrgScreen() {
  const go = useGo();
  return inAccount(
    <ChooseOrg
      orgs={JOINED}
      onChoose={async () => {
        await wait();
        go(HOME);
        return undefined;
      }}
      onCreate={notYet}
    />,
  );
}

export const ACCOUNTS = {
  账号_登录: () => <SignInScreen />,
  账号_登录出错: () => <SignInScreen failed />,
  账号_找回密码: () => <ForgotPasswordScreen />,
  账号_输入验证码: () => <VerifyCodeScreen />,
  账号_设置新密码: () => <SetPasswordScreen />,
  账号_选择组织: () => <ChooseOrgScreen />,
} satisfies Screens;
