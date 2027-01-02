export type Hsv = {
  /** 色相，0 到 360 */
  h: number;
  /** 饱和度，0 到 100 */
  s: number;
  /** 明度，0 到 100 */
  v: number;
};

// 色板和颜色框用的换算。对外的值都写成 #RRGGBB：带 #，六位大写

const channelsOf = (hex: string) =>
  [1, 3, 5].map((from) => Number.parseInt(hex.slice(from, from + 2), 16)) as [
    number,
    number,
    number,
  ];

const toHex = (channels: readonly number[]) =>
  `#${channels.map((value) => value.toString(16).padStart(2, "0")).join("")}`.toUpperCase();

/**
 * 把输入或粘贴的色值认成 #RRGGBB，认不出来是 null。
 * 能认六位和三位简写的色值，大小写、带不带 # 都行，也能认三个 0 到 255 的数，例如 37, 125, 224
 */
export function parseColor(text: string): string | null {
  // 中文输入法打出来的全角字符也认
  const source = text.normalize("NFKC").trim();
  const [, hex] = /^#?([\da-f]{6}|[\da-f]{3})$/i.exec(source) ?? [];
  if (hex)
    return `#${hex.length === 3 ? Array.from(hex, (digit) => digit + digit).join("") : hex}`.toUpperCase();

  const numbers = /^(?:rgb)?\s*\(?\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})\s*\)?$/i.exec(source);
  const channels = numbers?.slice(1).map(Number);
  return channels?.every((value) => value <= 255) ? toHex(channels) : null;
}

/** 写成三个数，例如 37, 125, 224 */
export const channelText = (hex: string) => channelsOf(hex).join(", ");

export function hsvToHex({ h, s, v }: Hsv): string {
  const channel = (offset: number) => {
    const k = (offset + h / 60) % 6;
    const depth = Math.max(0, Math.min(k, 4 - k, 1));
    return Math.round((v / 100) * (1 - (s / 100) * depth) * 255);
  };

  return toHex([channel(5), channel(3), channel(1)]);
}

/** 灰色没有色相，黑色连饱和度也没有，这时沿用 last 的，不跳回 0 */
export function hexToHsv(hex: string, last: Hsv = { h: 0, s: 0, v: 0 }): Hsv {
  const [r, g, b] = channelsOf(hex);
  const max = Math.max(r, g, b);
  const range = max - Math.min(r, g, b);

  const turn =
    max === r ? ((g - b) / range + 6) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4;

  return {
    h: range === 0 ? last.h : turn * 60,
    s: max === 0 ? last.s : (range / max) * 100,
    v: (max / 255) * 100,
  };
}

/** 是不是浅色，上面的勾要换成深色才看得清 */
export function isLight(hex: string): boolean {
  const [r, g, b] = channelsOf(hex);
  return (r * 299 + g * 587 + b * 114) / 1000 > 170;
}

/** 把输入的不透明度认成 0 到 100 的整数，带不带 % 都行，超出的收到两头。认不出来是 null */
export function parseOpacity(text: string): number | null {
  const [, digits] = /^(-?\d+(?:\.\d+)?)\s*%?$/.exec(text.normalize("NFKC").trim()) ?? [];
  return digits === undefined ? null : clampPercent(Math.round(Number(digits)));
}

/** 收到 0 到 100。不是数字时按 100 算 */
export const clampPercent = (value: number) =>
  Number.isNaN(value) ? 100 : Math.min(100, Math.max(0, value));
