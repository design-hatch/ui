import { checkEmail, onlyWrong } from "./form-check.ts";

export type ContactData = {
  name: string;
  email: string;
  /** 团队人数，没选时是空的 */
  size: string;
  message: string;
  agreed: boolean;
};

export const MESSAGE_MAX = 500;

/** 联系表单哪里没填好，每条都写清怎么改。顺序和页面上一样，提交后停到第一个 */
export function checkContact({ name, email, size, message, agreed }: ContactData) {
  const extra = [...message].length - MESSAGE_MAX;
  return onlyWrong({
    name: !name && "请写上怎么称呼你",
    email: checkEmail(email, "请写上邮箱，我们回信到这里"),
    size: !size && "请选择团队人数",
    message: message ? extra > 0 && `超出了 ${extra} 个字，请删短一些` : "请简单说说你的需求",
    agreed: !agreed && "请先阅读并同意隐私政策",
  });
}
