import { useRef, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { FormItem } from "@/components/ui/form-item";
import { Link } from "@/components/ui/link";
import type { RenderLink } from "@/components/ui/nav-link";
import { TextField } from "@/components/ui/text-field";
import { AccountTitle } from "./account-frame";
import { emailError } from "./email";
import { type Submit, useSubmit } from "./use-submit";

/** 找回密码第一步：填邮箱，发验证码 */
export function ForgotPassword({
  onSubmit,
  signInHref,
  renderLink,
}: {
  /** 邮箱在不在都算成功，免得泄露账号在不在。只有断网、发得太频繁这类才返回原因 */
  onSubmit: Submit<string>;
  signInHref: string;
  renderLink?: RenderLink;
}) {
  const [email, setEmail] = useState("");
  const [checked, setChecked] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const { status, failure, failures, submit } = useSubmit(onSubmit);
  const error = emailError(email);
  return (
    <>
      <AccountTitle title="找回密码" description="填写登录邮箱，我们会发一个验证码。" />
      {failure && <Banner key={failures} tone="error" title={failure} />}
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setChecked(true);
          if (error) input.current?.focus();
          else submit(email.trim());
        }}
        className="flex flex-col gap-6"
      >
        <FormItem label="邮箱" required error={checked ? error : undefined}>
          <TextField
            ref={input}
            size="lg"
            type="email"
            name="email"
            autoComplete="username"
            autoFocus
            placeholder="name@example.com"
            value={email}
            onValueChange={setEmail}
          />
        </FormItem>
        <Button type="submit" size="lg" loading={status !== "idle"}>
          发送验证码
        </Button>
      </form>
      <Link href={signInHref} renderLink={renderLink} className="self-center">
        返回登录
      </Link>
    </>
  );
}
