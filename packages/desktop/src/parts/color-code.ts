// 色板和颜色框共用的

/** 色块的边：很淡的一圈，白色这样的浅色才看得出边界 */
export const swatchEdge =
  "rounded-ui-sm inset-ring inset-ring-ui-bg-pressed forced-color-adjust-none";

/** 色码写到六位就马上换颜色，三位简写等离开时再认 */
export const isWholeCode = (text: string) => /^#?[\da-f]{6}$/i.test(text.normalize("NFKC").trim());
export const WRONG_CODE = "色值要写 6 位";
