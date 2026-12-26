"use client";

import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Link } from "@/components/ui/link";
import { PasswordField } from "@/components/ui/password-field";
import { TextField } from "@/components/ui/text-field";
import { checkSignIn, type SignInData } from "./account-check";
import { type FormErrors, type SubmitForm, useForm } from "./use-form";

export type SignInFormProps = {
  /** 已经知道的邮箱，例如刚重设完密码 */
  email?: string;
  /** 打开时就写着的原因 */
  errors?: FormErrors<SignInData>;
  /**
   * 交给接口，登录成功以后由项目换页。密码不对时返回 { password: "密码不对，还可以再试 4 次" }。
   * 邮箱没注册过也这样说，不透露账号在不在
   */
  onSignIn: SubmitForm<SignInData>;
  forgotHref: string;
};

/** 登录表单：不成功时邮箱留着，焦点回到密码框并选中，直接重新输 */
export function SignInForm({ email, errors, onSignIn, forgotHref }: SignInFormProps) {
  const { failure, form, field, button } = useForm<SignInData>({
    read: (values, text) => ({
      email: text("email"),
      // 前后的空格也可能是密码的一部分
      password: String(values.get("password") ?? ""),
      remember: values.has("remember"),
    }),
    check: checkSignIn,
    onSubmit: onSignIn,
    errors,
  });
  return (
    <form {...form} className="flex flex-col gap-6">
      <TextField
        {...field("email")}
        on="auto"
        label="邮箱"
        type="email"
        autoComplete="username"
        placeholder="name@example.com"
        defaultValue={email}
        aria-required
      />
      <PasswordField
        {...field("password")}
        on="auto"
        label="密码"
        autoComplete="current-password"
        placeholder="请输入密码"
        aria-required
      />
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <Checkbox name="remember" defaultChecked disabled={button.loading}>
          记住我
        </Checkbox>
        <Link href={forgotHref}>忘记密码</Link>
      </div>
      {failure && <Banner tone="error" title={failure} permanent />}
      <Button {...button} size="xl">
        登录
      </Button>
    </form>
  );
}
