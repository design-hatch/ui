import { AccountPage, AccountTitle } from "./account-page";
import { ResetPasswordForm, type ResetPasswordFormProps } from "./reset-password-form";

/** 账号 · 找回密码 · 设新密码：从邮件里的链接进来 */
export const ResetPassword = (props: ResetPasswordFormProps) => (
  <AccountPage>
    <AccountTitle title="设一个新密码" description="设好以后，其他设备会自动退出登录。" />
    <ResetPasswordForm {...props} />
  </AccountPage>
);
