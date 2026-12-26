"use client";

import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { PasswordField } from "@/components/ui/password-field";
import { checkNewPassword, onlyWrong, PASSWORD_RULE } from "./form-check";
import { type SubmitForm, useForm } from "./use-form";

type ResetPasswordData = { password: string };

export type ResetPasswordFormProps = {
  /** 给哪个账号设置，不显示，密码管理器靠它更新对的那一条 */
  email: string;
  /** 交给接口，成功以后由项目换页 */
  onSave: SubmitForm<ResetPasswordData>;
};

/** 只输入一次，一开始就显示出来，方便核对 */
export function ResetPasswordForm({ email, onSave }: ResetPasswordFormProps) {
  const read = (values: FormData) => ({ password: String(values.get("password") ?? "") });
  const check = (data: ResetPasswordData) =>
    onlyWrong({ password: checkNewPassword(data.password) });
  const { failure, form, field, button } = useForm<ResetPasswordData>({
    read,
    check,
    onSubmit: onSave,
  });
  return (
    <form {...form} className="flex flex-col gap-6">
      <input hidden readOnly name="email" autoComplete="username" value={email} />
      <PasswordField
        {...field("password")}
        on="auto"
        label="新密码"
        autoComplete="new-password"
        placeholder="请输入新密码"
        description={PASSWORD_RULE}
        defaultRevealed
        // 提交时会自动藏起来。没通过检查的还要接着改，先不藏
        onRevealedChange={(_, details) => {
          const box = form.ref.current;
          if (details.reason !== "form-submit" || !box) return;
          if (checkNewPassword(read(new FormData(box)).password)) details.cancel();
        }}
        aria-required
      />
      {failure && <Banner tone="error" title={failure} permanent />}
      <Button {...button} size="xl">
        保存并登录
      </Button>
    </form>
  );
}
