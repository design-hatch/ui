const WORDS = ["零", "一", "两", "三", "四", "五", "六", "七", "八", "九", "十"];

/** 量词前面的数：一项、两项、三项。十以上写数字 */
export const countWord = (count: number): string => WORDS[count] ?? ` ${count} `;
