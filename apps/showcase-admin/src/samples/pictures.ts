/** 示例用的图片：几个色块，不是真的照片 */
const picture = (from: string, to: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><path fill="url(#g)" d="M0 0h96v96H0z"/><circle cx="68" cy="28" r="10" fill="white" opacity=".7"/><path fill="white" opacity=".5" d="M0 76l28-30 22 22 14-12 32 28v12H0z"/></svg>`,
  )}`;

export const PICTURES = [
  picture("slateblue", "lightskyblue"),
  picture("seagreen", "palegreen"),
  picture("coral", "khaki"),
] as const;
