// 设置里几个字段怎么检查，不依赖界面，测试直接加载这个文件

/** 手机号哪里不对。可以不填，中间的空格和短横线不管 */
export function phoneError(phone: string): string | undefined {
  const digits = phone.replace(/[\s-]/g, "");
  if (digits === "" || /^1\d{10}$/.test(digits)) return undefined;
  return "请输入 11 位手机号，例如 138 0000 0000";
}

/** 税号：15 到 20 位，只有数字和大写字母 */
export function taxIdError(taxId: string): string | undefined {
  if (taxId.trim() === "") return "请输入税号";
  return /^[\dA-Z]{15,20}$/.test(taxId.trim())
    ? undefined
    : "税号是 15 到 20 位的数字和大写字母，请对照营业执照";
}
