/** 只看大概对不对：前后都有字、有一个 @、没有空格。真的有没有这个邮箱只有服务器知道 */
export const emailProblem = (email: string): string | undefined =>
  /^[^\s@]+@[^\s@]+$/.test(email.trim()) ? undefined : "邮箱要写成 name@example.com 的样子";
