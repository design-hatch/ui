import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Divider } from "@/components/ui/divider";
import { isComposing } from "@/components/ui/lib";
import { PasswordField } from "@/components/ui/password-field";
import { ScrollArea } from "@/components/ui/scroll-bar";
import { TextField } from "@/components/ui/text-field";
import { toast } from "@/components/ui/toast";
import { LinkButton } from "./link-button";
import { emailProblem } from "./sign-in-email";
import { NOT_SENT, type Submit, useSubmit } from "./use-submit";

export type SignInForm = { email: string; password: string; remember: boolean };

export type SignInProps = {
  /** 打开时填好的，例如上次用的邮箱 */
  initialForm?: Partial<SignInForm>;
  /** 打开时就写着的原因 */
  initialFailure?: string;
  /**
   * 邮箱或密码不对时返回原因，写在密码下面，不要指明是哪一个不对，免得泄露账号在不在。
   * 没连上服务器时抛出错误：不是密码的问题，用轻提示说
   */
  onSubmit: Submit<SignInForm>;
  /** 交给系统的浏览器去登录 */
  onBrowser: (email: string) => void;
  onForgot: () => void;
  onRegister: () => void;
};

/** 登录，放在单独的小窗口里。没成功时填的都留着，光标回到密码框并选中，直接重输 */
export function SignIn({
  initialForm,
  initialFailure,
  onSubmit,
  onBrowser,
  onForgot,
  onRegister,
}: SignInProps) {
  const [form, setForm] = useState<SignInForm>({
    email: initialForm?.email ?? "",
    password: initialForm?.password ?? "",
    remember: initialForm?.remember ?? true,
  });
  /** 原因说的是哪一次填的。改过以后就不再标红 */
  const [tried, setTried] = useState(form);
  const [wrongEmail, setWrongEmail] = useState<string>();
  const email = useRef<HTMLInputElement>(null);
  const password = useRef<HTMLInputElement>(null);
  const { status, failure, failures, submit } = useSubmit(onSubmit, initialFailure);
  const busy = status !== "idle";

  useEffect(() => {
    if (!failure) return;
    if (failure === NOT_SENT) return toast.error("没有登录成功，请检查网络后重试");
    password.current?.focus();
    password.current?.select();
    // 原因和上次一样时，也要再回到密码框
  }, [failure, failures]);

  const rejected =
    !busy && failure !== NOT_SENT && form.email === tried.email && form.password === tried.password;
  const ready = form.email.trim() !== "" && form.password !== "";

  /** 正在登录时，填好的不变 */
  const change = (patch: Partial<SignInForm>) => {
    if (!busy) setForm({ ...form, ...patch });
  };
  const send = () => {
    if (busy || !ready) return;
    const problem = emailProblem(form.email);
    setWrongEmail(problem);
    if (problem) return email.current?.focus();
    setTried(form);
    void submit({ ...form, email: form.email.trim() });
  };
  /** 还没写密码时，在邮箱里按回车是去写密码 */
  const onEmailKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" || isComposing(event) || form.password) return;
    event.preventDefault();
    if (form.email.trim()) password.current?.focus();
  };

  return (
    <ScrollArea className="min-h-0 flex-1" focusable={false}>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
        className="flex flex-col gap-5 px-10 pt-12 pb-6"
      >
        <div className="flex flex-col items-center gap-4">
          <BrandLogo size={48} />
          <div className="flex flex-col gap-1 text-center">
            <h1 className="text-ui-2xl leading-ui-tight font-bold">登录</h1>
            <p className="text-ui-sm text-ui-text-secondary">登录后，内容会同步到每一台电脑</p>
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <TextField
            ref={email}
            label="邮箱"
            name="email"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus={!initialFailure}
            placeholder="请输入邮箱"
            value={form.email}
            onValueChange={(value) => {
              change({ email: value });
              setWrongEmail(undefined);
            }}
            onKeyDown={onEmailKeyDown}
            error={wrongEmail}
          />
          <PasswordField
            ref={password}
            label="密码"
            name="password"
            autoComplete="current-password"
            placeholder="请输入密码"
            value={form.password}
            onValueChange={(value) => change({ password: value })}
            error={rejected ? failure : undefined}
          />
          <div className="flex items-center justify-between gap-4">
            <Checkbox
              name="remember"
              checked={form.remember}
              onCheckedChange={(remember) => change({ remember })}
            >
              保持登录
            </Checkbox>
            <LinkButton onClick={onForgot}>忘记密码</LinkButton>
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <Button type="submit" size="lg" disabled={!ready} loading={busy}>
            登录
          </Button>
          <Divider>或</Divider>
          <Button
            variant="secondary"
            size="lg"
            disabled={busy}
            onClick={() => onBrowser(form.email.trim())}
          >
            用浏览器登录
          </Button>
        </div>
        <p className="flex justify-center gap-1 text-ui-sm text-ui-text-secondary">
          还没有账号？
          <LinkButton onClick={onRegister}>注册</LinkButton>
        </p>
      </form>
    </ScrollArea>
  );
}
