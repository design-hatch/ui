import { Lock } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FormItem } from "@/components/ui/form-item";
import { PasswordField } from "@/components/ui/password-field";
import { toast } from "@/components/ui/toast";
import { Row } from "../../row";

export function PasswordFieldDemo() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  return (
    <>
      <Row label="高度">
        <PasswordField aria-label="中" placeholder="请输入密码" className="w-60" />
        <PasswordField aria-label="大" size="lg" placeholder="登录页用" className="w-60" />
      </Row>
      <Row label="图标">
        <PasswordField aria-label="带图标" icon={Lock} placeholder="请输入密码" className="w-60" />
      </Row>
      <Row label="状态">
        <PasswordField aria-label="已隐藏" defaultValue="Sunny-2468" className="w-60" />
        <PasswordField
          aria-label="一开始就显示"
          defaultRevealed
          defaultValue="Sunny-2468"
          className="w-60"
        />
        <PasswordField aria-label="错误" error defaultValue="Sunny-2468" className="w-60" />
        <PasswordField aria-label="禁用" disabled defaultValue="Sunny-2468" className="w-60" />
      </Row>
      <Row label="在表单里">
        <form
          className="flex w-80 flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (password.length < 8) setError("密码至少 8 位");
            else toast.success("已提交");
          }}
        >
          <FormItem label="登录密码" required error={error}>
            <PasswordField
              value={password}
              onValueChange={(next) => {
                setPassword(next);
                setError(undefined);
              }}
              placeholder="请输入密码"
            />
          </FormItem>
          <Button type="submit">提交</Button>
        </form>
      </Row>
    </>
  );
}
