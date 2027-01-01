import { PasswordField } from "@ui/admin/password-field";
import { PasswordStrength } from "../components/password-strength";
import type { Request } from "./attempt";
import { need, type Rules } from "./form-check.ts";
import { isAllowed, PASSWORD_RULE, strength } from "./password-rules";
import { SaveCard } from "./settings-card";
import { FormField, Pair } from "./use-form";

const EMPTY = { current: "", next: "", again: "" };

const RULES: Rules<typeof EMPTY> = {
  current: need("请输入现在的密码"),
  next: (next, { current }) => {
    if (!isAllowed(next)) return PASSWORD_RULE;
    return next === current ? "新密码不能和现在的一样" : undefined;
  },
  again: (again, { next }) => {
    if (!again) return "请再输一次新密码";
    return again === next ? undefined : "两次输入的不一样";
  },
};

/** 修改密码：先输现在的，再输两遍新的。改好以后几个框都清空 */
export const ChangePassword = ({
  email,
  onChange,
  onDirtyChange,
}: {
  /** 改哪个账号的，不显示，密码管理器靠它更新对的那一条 */
  email: string;
  onChange: Request<[current: string, next: string]>;
  onDirtyChange: (dirty: boolean) => void;
}) => (
  <SaveCard
    once
    title="修改密码"
    saveLabel="修改密码"
    doneText="密码已修改，别的设备要重新登录"
    saved={EMPTY}
    rules={RULES}
    onSave={({ current, next }) => onChange(current, next)}
    onDirtyChange={onDirtyChange}
  >
    {(form) => (
      <>
        <input hidden readOnly type="text" name="email" autoComplete="username" value={email} />
        <Pair>
          <FormField form={form} name="current" label="现在的密码" required>
            <PasswordField
              name="current-password"
              autoComplete="current-password"
              value={form.values.current}
              onValueChange={(current) => form.set({ current })}
            />
          </FormField>
        </Pair>
        <Pair>
          <div className="flex flex-col gap-2">
            <FormField
              form={form}
              name="next"
              label="新密码"
              required
              description={`${PASSWORD_RULE}。`}
            >
              <PasswordField
                name="new-password"
                autoComplete="new-password"
                value={form.values.next}
                onValueChange={(next) => form.set({ next })}
              />
            </FormField>
            {form.values.next !== "" && <PasswordStrength {...strength(form.values.next)} />}
          </div>
          <FormField form={form} name="again" label="再输一次" required>
            <PasswordField
              name="new-password-again"
              autoComplete="new-password"
              value={form.values.again}
              onValueChange={(again) => form.set({ again })}
            />
          </FormField>
        </Pair>
      </>
    )}
  </SaveCard>
);
