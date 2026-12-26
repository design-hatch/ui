export type ContactData = {
  name: string;
  email: string;
  /** 团队人数，没选时是空的 */
  size: string;
  message: string;
  agreed: boolean;
};

export type ContactErrors = Partial<Record<keyof ContactData, string>>;

export const MESSAGE_MAX = 500;

/** 格式只看个大概：地址到底能不能收信，发出去才知道 */
export const looksLikeEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);

/** 联系表单哪里没填好，每条都写清怎么改。顺序和页面上一样，提交后停到第一个 */
export function checkContact({ name, email, size, message, agreed }: ContactData): ContactErrors {
  return {
    ...(!name && { name: "请写上怎么称呼你" }),
    ...(!email
      ? { email: "请写上邮箱，我们回信到这里" }
      : !looksLikeEmail(email) && { email: "邮箱格式不完整，请检查后重试" }),
    ...(!size && { size: "请选择团队人数" }),
    ...(!message
      ? { message: "请简单说说你的需求" }
      : [...message].length > MESSAGE_MAX && {
          message: `超出了 ${[...message].length - MESSAGE_MAX} 个字，请删短一些`,
        }),
    ...(!agreed && { agreed: "请先阅读并同意隐私政策" }),
  };
}
