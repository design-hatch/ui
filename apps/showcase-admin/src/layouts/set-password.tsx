import { type FocusEvent, useRef, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { FormItem } from "@/components/ui/form-item";
import { PasswordField } from "@/components/ui/password-field";
import { PasswordStrength } from "@/components/ui/password-strength";
import { AccountTitle } from "./account-frame";
import { PASSWORD_RULE, strength } from "./password-rules";
import { type Submit, useSubmit } from "./use-submit";

/** 找回密码第三步：设置新密码，保存后直接登录 */
export function SetPassword({
  email,
  initialPassword = "",
  onSubmit,
}: {
  /** 给哪个账号设置，不显示，密码管理器靠它更新对的那一条 */
  email: string;
  /** 打开时两个框里已经填好的 */
  initialPassword?: string;
  onSubmit: Submit<string>;
}) {
  const [password, setPassword] = useState(initialPassword);
  const [again, setAgain] = useState(initialPassword);
  const [checked, setChecked] = useState(false);
  /** 上次离开输入框、或者提交时，两个框里是什么。之后又改了的，等再离开才说不一样 */
  const [settled, setSettled] = useState<string>();
  const first = useRef<HTMLInputElement>(null);
  const second = useRef<HTMLInputElement>(null);
  const { status, failure, failures, submit } = useSubmit(onSubmit);

  const { level, hint } = strength(password);
  const weak = level === null || level === "weak";
  const passed = !weak && again === password;
  const both = `${password}\n${again}`;
  let mismatch: string | undefined;
  if (checked && again === "") mismatch = "请再输一次新密码";
  else if (settled === both && again !== "" && again !== password) mismatch = "两次输入的不一样";
  const leave = (event: FocusEvent<HTMLElement>) => {
    // 点右边的眼睛不算离开
    if (!event.currentTarget.contains(event.relatedTarget)) setSettled(both);
  };

  return (
    <>
      <AccountTitle title="设置新密码" description={`${PASSWORD_RULE}。`} />
      {failure && <Banner key={failures} tone="error" title={failure} />}
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setChecked(true);
          setSettled(both);
          if (passed) submit(password);
          else (weak ? first : second).current?.focus();
        }}
        className="flex flex-col gap-6"
      >
        <input hidden readOnly type="text" name="email" autoComplete="username" value={email} />
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2" onBlur={leave}>
            <FormItem label="新密码" required error={checked && weak ? PASSWORD_RULE : undefined}>
              <PasswordField
                ref={first}
                size="lg"
                name="new-password"
                autoComplete="new-password"
                autoFocus
                // 看得见才不容易输错，下面还要再输一次
                defaultRevealed
                // 提交时会自动藏起来。没通过检查的还要接着改，先不藏
                onRevealedChange={(_, details) => {
                  if (details.reason === "form-submit" && !passed) details.cancel();
                }}
                value={password}
                onValueChange={setPassword}
              />
            </FormItem>
            <PasswordStrength level={level} hint={hint} />
          </div>
          <div onBlur={leave}>
            <FormItem label="再输一次" required error={mismatch}>
              <PasswordField
                ref={second}
                size="lg"
                name="new-password-again"
                autoComplete="new-password"
                value={again}
                onValueChange={setAgain}
              />
            </FormItem>
          </div>
        </div>
        <Button type="submit" size="lg" loading={status !== "idle"}>
          保存并登录
        </Button>
      </form>
    </>
  );
}
