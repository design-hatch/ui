import { Link } from "@/components/ui/link";
import { AccountPage, AccountSwitch } from "./account-page";
import { ForgotPasswordForm, type ForgotPasswordFormProps } from "./forgot-password-form";

export type ForgotPasswordProps = ForgotPasswordFormProps & { signInHref: string };

/** 账号 · 找回密码 */
export const ForgotPassword = ({ signInHref, ...form }: ForgotPasswordProps) => (
  <AccountPage>
    <ForgotPasswordForm {...form} />
    <AccountSwitch>
      想起来了？<Link href={signInHref}>返回登录</Link>
    </AccountSwitch>
  </AccountPage>
);
