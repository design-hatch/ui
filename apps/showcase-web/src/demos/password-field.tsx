import { PasswordField } from "@/components/ui/password-field";
import { Surfaces } from "../surfaces";

const RULE = "至少 8 位，包含字母和数字";

export function PasswordFieldDemo() {
  return (
    <Surfaces>
      {(on) => (
        <>
          <PasswordField
            on={on}
            label="密码"
            placeholder="请输入密码"
            description={RULE}
            autoComplete="new-password"
          />
          <PasswordField on={on} label="密码" defaultValue="river-2026" description={RULE} />
          <PasswordField
            on={on}
            label="新密码，一开始就显示"
            defaultValue="river-2026"
            description={RULE}
            autoComplete="new-password"
            defaultRevealed
          />
          <PasswordField
            on={on}
            label="密码"
            defaultValue="2026"
            description={RULE}
            error="密码太短，至少 8 位"
          />
          <PasswordField
            on={on}
            label="密码"
            defaultValue="river-2026"
            description={RULE}
            disabled
          />
        </>
      )}
    </Surfaces>
  );
}
