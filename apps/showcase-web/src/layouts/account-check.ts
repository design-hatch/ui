import { checkEmail, checkNewPassword, onlyWrong } from "./form-check.ts";

export type SignInData = { email: string; password: string; remember: boolean };

/** 登录哪里没填好。密码的样子不检查，对不对由接口说 */
export const checkSignIn = ({ email, password }: SignInData) =>
  onlyWrong({ email: checkEmail(email), password: !password && "请输入密码" });

export type SignUpData = { name: string; email: string; password: string; agreed: boolean };

export const checkSignUp = ({ name, email, password, agreed }: SignUpData) =>
  onlyWrong({
    name: !name && "请写上怎么称呼你",
    email: checkEmail(email, "请写上邮箱，验证邮件发到这里"),
    password: checkNewPassword(password),
    agreed: !agreed && "请先阅读并同意服务条款和隐私政策",
  });
