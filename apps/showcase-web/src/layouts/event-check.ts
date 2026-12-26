import { checkPhone, onlyWrong } from "./form-check.ts";

export type EventSignUpData = {
  name: string;
  /** 只有数字 */
  phone: string;
  /** 几个人来 */
  people: string;
  /** 选填 */
  question: string;
  agreed: boolean;
};

export const QUESTION_MAX = 500;

/** 报名表哪里没填好，顺序和页面上一样 */
export function checkEventSignUp({ name, phone, question, agreed }: EventSignUpData) {
  const extra = [...question].length - QUESTION_MAX;
  return onlyWrong({
    name: !name && "请写上怎么称呼你",
    phone: checkPhone(phone),
    question: extra > 0 && `超出了 ${extra} 个字，请删短一些`,
    agreed: !agreed && "请先阅读并同意隐私政策",
  });
}
