"use client";

import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Link } from "@/components/ui/link";
import { PasswordField } from "@/components/ui/password-field";
import { TextField } from "@/components/ui/text-field";
import { checkSignUp, type SignUpData } from "./account-check";
import { Consent } from "./blocks/consent";
import { PASSWORD_RULE } from "./form-check";
import { type SubmitForm, useForm } from "./use-form";

export type SignUpFormProps = {
  termsHref: string;
  privacyHref: string;
  /** 交给接口，成功以后由项目换到验证邮箱那一页。说得清是哪一项的，返回那一项的原因 */
  onSignUp: SubmitForm<SignUpData>;
};

export function SignUpForm({ termsHref, privacyHref, onSignUp }: SignUpFormProps) {
  const { failure, form, field, consent, button } = useForm<SignUpData>({
    read: (values, text) => ({
      name: text("name"),
      email: text("email"),
      password: String(values.get("password") ?? ""),
      agreed: values.has("agreed"),
    }),
    check: checkSignUp,
    onSubmit: onSignUp,
  });
  return (
    <form {...form} className="flex flex-col gap-6">
      <TextField
        {...field("name")}
        on="auto"
        label="姓名"
        autoComplete="name"
        placeholder="怎么称呼你"
        aria-required
      />
      <TextField
        {...field("email")}
        on="auto"
        label="邮箱"
        type="email"
        autoComplete="username"
        placeholder="name@example.com"
        description="会发一封验证邮件"
        aria-required
      />
      <PasswordField
        {...field("password")}
        on="auto"
        label="密码"
        autoComplete="new-password"
        placeholder="请输入密码"
        description={PASSWORD_RULE}
        aria-required
      />
      <Consent {...consent("agreed")}>
        我已阅读并同意{" "}
        <Link href={termsHref} external>
          服务条款
        </Link>
        和
        <Link href={privacyHref} external>
          隐私政策
        </Link>
      </Consent>
      {failure && <Banner tone="error" title={failure} permanent />}
      <Button {...button} size="xl">
        注册
      </Button>
    </form>
  );
}
