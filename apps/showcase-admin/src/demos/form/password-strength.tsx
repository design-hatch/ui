import { useState } from "react";
import { FormItem } from "@/components/ui/form-item";
import { PasswordField } from "@/components/ui/password-field";
import { type PasswordLevel, PasswordStrength } from "@/components/ui/password-strength";
import { Row } from "../../row";

/** 只是示例，规则由项目自己定 */
function check(password: string): { level: PasswordLevel | null; hint?: string } {
  if (!password) return { level: null, hint: "至少 8 位，包含字母、数字和符号" };
  const mixed = [/[a-z]/i, /\d/, /[^a-z\d]/i].every((rule) => rule.test(password));
  if (!mixed) return { level: "weak", hint: "再加入数字和符号" };
  if (password.length < 12) return { level: "medium", hint: "再长一些会更安全" };
  return { level: "strong" };
}

export function PasswordStrengthDemo() {
  const [password, setPassword] = useState("");
  return (
    <>
      <Row label="强度">
        <PasswordStrength level="weak" hint="再加入数字和符号" className="w-60" />
        <PasswordStrength level="medium" hint="再长一些会更安全" className="w-60" />
        <PasswordStrength level="strong" className="w-60" />
      </Row>
      <Row label="走一遍">
        <div className="flex w-80 flex-col gap-2">
          <FormItem label="新密码" required>
            <PasswordField
              value={password}
              onValueChange={setPassword}
              autoComplete="new-password"
              placeholder="请输入新密码"
            />
          </FormItem>
          <PasswordStrength {...check(password)} />
        </div>
      </Row>
    </>
  );
}
