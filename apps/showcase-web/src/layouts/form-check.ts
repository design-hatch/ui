/** 格式只看个大概：地址到底能不能收信，发出去才知道 */
export const looksLikeEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);

/** 邮箱哪里不对，没问题时是 undefined。missing 是没填时写的，说清要它做什么 */
export function checkEmail(email: string, missing = "请写上邮箱") {
  if (!email) return missing;
  if (!looksLikeEmail(email)) return "邮箱格式不完整，请检查后重试";
}

export const PASSWORD_RULE = "至少 8 位，包含字母和数字";

/** 新设的密码哪里不合要求。登录时不检查：以前的要求可能不一样 */
export function checkNewPassword(password: string) {
  if (!password) return "请设一个密码";
  if ([...password].length < 8) return "密码太短，至少 8 位";
  if (!/\p{L}/u.test(password)) return "密码里还要有字母";
  if (!/\d/.test(password)) return "密码里还要有数字";
}

/** 手机号里的数字。空格、横线和开头的 +86 去掉 */
export const phoneDigits = (text: string) => text.replace(/^\s*(\+|00)86/, "").replace(/\D/g, "");

/** 写成 138 0000 0000，方便核对。位数不对的原样留着 */
export const formatPhone = (text: string) => {
  const digits = phoneDigits(text);
  return digits.length === 11 ? digits.replace(/^(.{3})(.{4})/, "$1 $2 ") : text;
};

const COUNTS = ["", "一", "两", "三"];

/** 大陆的手机号哪里不对，说清差几位 */
export function checkPhone(text: string) {
  const digits = phoneDigits(text);
  if (!digits) return "请写上手机号";
  const off = Math.abs(digits.length - 11);
  const some = COUNTS[off] ?? ` ${off} `;
  if (digits.length < 11) return `少了${some}位，请检查一下`;
  if (digits.length > 11) return `多了${some}位，请检查一下`;
  if (!digits.startsWith("1")) return "手机号要以 1 开头，请检查一下";
}

/** 去掉没有问题的几项，留下的先后和页面上一样 */
export const onlyWrong = <Name extends string>(all: Record<Name, string | false | undefined>) =>
  Object.fromEntries(Object.entries(all).filter(([, reason]) => reason)) as Partial<
    Record<Name, string>
  >;
