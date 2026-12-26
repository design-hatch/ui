import { KeyRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Divider } from "@/components/ui/divider";
import { FormItem } from "@/components/ui/form-item";
import { Link } from "@/components/ui/link";
import type { RenderLink } from "@/components/ui/nav-link";
import { PasswordField } from "@/components/ui/password-field";
import { TextField } from "@/components/ui/text-field";
import { AccountTitle } from "./account-frame";
import { emailError } from "./email";
import { NOT_SENT, type Submit, useSubmit } from "./use-submit";

export type SignInForm = { email: string; password: string; remember: boolean };

/** 登录。不成功时内容都留着，光标回到密码框并选中，直接重输 */
export function SignIn({
  initialForm = { email: "", password: "", remember: true },
  initialFailure,
  onSubmit,
  onSingleSignOn,
  forgotHref,
  renderLink,
}: {
  initialForm?: SignInForm;
  /** 打开时就显示的失败原因 */
  initialFailure?: string;
  /** 原因里不说是邮箱还是密码不对，免得泄露账号在不在 */
  onSubmit: Submit<SignInForm>;
  onSingleSignOn: () => void;
  forgotHref: string;
  renderLink?: RenderLink;
}) {
  const [form, setForm] = useState(initialForm);
  const [checked, setChecked] = useState(false);
  /** 上次提交的密码。改过以后就不再标红 */
  const [tried, setTried] = useState(initialForm.password);
  const email = useRef<HTMLInputElement>(null);
  const password = useRef<HTMLInputElement>(null);
  const { status, failure, failures, submit } = useSubmit(onSubmit, initialFailure);
  useEffect(() => {
    // 没连上接口，不是密码不对，再点一次就行
    if (failures === 0 || failure === NOT_SENT) return;
    password.current?.focus();
    password.current?.select();
  }, [failures]);

  const wrongEmail = emailError(form.email);
  const send = () => {
    setChecked(true);
    if (wrongEmail) return email.current?.focus();
    if (!form.password) return password.current?.focus();
    setTried(form.password);
    submit({ ...form, email: form.email.trim() });
  };

  return (
    <>
      <AccountTitle title="登录" />
      {/* 同一个原因再来一次时换一条新的，读屏才会再念 */}
      {failure && <Banner key={failures} tone="error" title={failure} />}
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col gap-4">
          <FormItem label="邮箱" required error={checked ? wrongEmail : undefined}>
            <TextField
              ref={email}
              size="lg"
              type="email"
              name="email"
              autoComplete="username"
              autoFocus={!initialFailure}
              placeholder="name@example.com"
              value={form.email}
              onValueChange={(value) => setForm({ ...form, email: value })}
            />
          </FormItem>
          <FormItem
            label="密码"
            required
            error={checked && !form.password ? "请输入密码" : undefined}
          >
            <PasswordField
              ref={password}
              size="lg"
              name="password"
              autoComplete="current-password"
              placeholder="请输入密码"
              value={form.password}
              onValueChange={(value) => setForm({ ...form, password: value })}
              error={
                (checked && !form.password) ||
                (status === "idle" &&
                  failure !== undefined &&
                  failure !== NOT_SENT &&
                  form.password === tried)
              }
            />
          </FormItem>
          <div className="flex items-center justify-between">
            <Checkbox
              name="remember"
              checked={form.remember}
              onCheckedChange={(remember) => setForm({ ...form, remember })}
            >
              7 天内免登录
            </Checkbox>
            <Link href={forgotHref} renderLink={renderLink}>
              忘记密码
            </Link>
          </div>
        </div>
        <Button type="submit" size="lg" loading={status !== "idle"}>
          登录
        </Button>
      </form>
      <Divider>或</Divider>
      <Button type="button" variant="outline" size="lg" icon={KeyRound} onClick={onSingleSignOn}>
        用单点登录
      </Button>
    </>
  );
}
