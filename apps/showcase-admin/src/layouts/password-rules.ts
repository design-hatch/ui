import type { PasswordLevel } from "@/components/ui/password-strength";

export const PASSWORD_RULE = "至少 8 位，包含字母和数字";

/** 不合规则的是弱；合了是中；再有符号，或者大小写都有、又够长的是强 */
export function strength(password: string): { level: PasswordLevel | null; hint?: string } {
  if (password === "") return { level: null };
  const missing = [
    password.length < 8 && "至少 8 位",
    !/[a-z]/i.test(password) && "加入字母",
    !/\d/.test(password) && "加入数字",
  ].filter(Boolean);
  if (missing.length > 0) return { level: "weak", hint: `还要${missing.join("、")}` };
  const symbol = /[^a-z\d]/i.test(password);
  const long = /[a-z]/.test(password) && /[A-Z]/.test(password) && password.length >= 12;
  if (symbol || long) return { level: "strong" };
  return { level: "medium", hint: "加入符号会更安全" };
}

/** 密码能不能用 */
export const isAllowed = (password: string) => {
  const { level } = strength(password);
  return level !== null && level !== "weak";
};
