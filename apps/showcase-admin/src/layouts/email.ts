/** 只认得出明显不对的：少了一截、两个写在一起、带着尖括号或引号、最后多一个点。地址在不在，发一封才知道 */
const COMPLETE = /^[^\s@,，;；、<>"]+@[^\s@,，;；、<>"]+\.[^\s@,，;；、<>".]+$/;

/** 邮箱哪里不对，没问题时是 undefined */
export function emailError(email: string) {
  if (email.trim() === "") return "请输入邮箱";
  if (!COMPLETE.test(email.trim())) return "请输入完整的邮箱地址，例如 name@example.com";
}

/** zhangsan@example.com 写成 zhang***@example.com，名字只露出前三分之二 */
export function maskEmail(email: string) {
  const at = email.lastIndexOf("@");
  return `${email.slice(0, Math.floor((at * 2) / 3))}***${email.slice(at)}`;
}
