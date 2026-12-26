import { Link } from "@/components/ui/link";
import { AccountPage, AccountSwitch, AccountTitle } from "./account-page";
import { VerifyEmailForm, type VerifyEmailFormProps } from "./verify-email-form";

export type VerifyEmailProps = VerifyEmailFormProps & {
  /** 验证码发到了哪里 */
  email: string;
  /** 多久以后就不能用了，例如“10 分钟” */
  validFor: string;
  /** 邮箱写错了，去哪里改 */
  changeHref: string;
};

/** 账号 · 注册 · 验证邮箱 */
export const VerifyEmail = ({ email, validFor, changeHref, ...form }: VerifyEmailProps) => (
  <AccountPage>
    <AccountTitle
      title="查收验证码"
      description={`6 位数字已经发到 ${email}，${validFor}内有效。`}
    />
    <VerifyEmailForm {...form} />
    <AccountSwitch>
      邮箱写错了？<Link href={changeHref}>换一个</Link>
    </AccountSwitch>
  </AccountPage>
);
