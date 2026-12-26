import { Link } from "@/components/ui/link";
import { AccountPage, AccountSwitch, AccountTitle } from "./account-page";
import { SignUpForm, type SignUpFormProps } from "./sign-up-form";

export type SignUpProps = SignUpFormProps & {
  /** 一句话说清注册能得到什么 */
  description: string;
  signInHref: string;
};

/** 账号 · 注册：只问姓名、邮箱和密码，其他资料进去以后再补 */
export const SignUp = ({ description, signInHref, ...form }: SignUpProps) => (
  <AccountPage>
    <AccountTitle title="免费注册" description={description} />
    <SignUpForm {...form} />
    <AccountSwitch>
      已经有账号？<Link href={signInHref}>登录</Link>
    </AccountSwitch>
  </AccountPage>
);
