import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@/components/ui/link";
import { PasswordField } from "@/components/ui/password-field";

const PASSWORD_CARD =
  "grid max-w-180 grid-cols-2 gap-5 rounded-ui-xl bg-ui-bg-surface p-6 shadow-ui-sm";

export function PasswordFieldDemo() {
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  return (
    <>
      <div className={PASSWORD_CARD}>
        <PasswordField label="密码" placeholder="请输入密码" description="至少 8 位" />
        <PasswordField label="密码" defaultValue="sample-pass" description="至少 8 位" />
        <PasswordField
          label="密码"
          defaultValue="sample-pass"
          error="密码不对，请重新输入"
          required
          labelEnd={<Link href="#password-field">忘记密码</Link>}
        />
        <PasswordField label="密码" defaultValue="sample-pass" description="至少 8 位" disabled />
        <PasswordField label="密码" defaultValue="sample-pass" readOnly />
        <fieldset disabled>
          <PasswordField label="整张表单禁用" defaultValue="sample-pass" description="至少 8 位" />
        </fieldset>
      </div>
      <form
        className="flex max-w-100 flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (checking) return;
          setChecking(true);
          setTimeout(() => {
            setChecking(false);
            setError("密码不对，请重新输入");
          }, 800);
        }}
      >
        <PasswordField
          label="窗口底色上，高 40"
          name="password"
          placeholder="请输入密码"
          size="lg"
          on="page"
          error={error}
          onValueChange={() => setError("")}
        />
        <Button type="submit" size="lg" loading={checking}>
          登录
        </Button>
      </form>
    </>
  );
}
