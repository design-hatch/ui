/** 示例用的图片：天、山和太阳。真的照片在页面里用 */
const draw = (sky: string, ground: string, sun: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="${sky}"/><circle cx="230" cy="66" r="26" fill="${sun}"/><path d="M0 150 90 84l70 52 60-38 100 66v36H0z" fill="${ground}"/></svg>`,
  )}`;

export const FILES_PICTURES = {
  dawn: draw("#f6d9c4", "#7a5c61", "#fff3df"),
  noon: draw("#bfe0f2", "#4b7f6b", "#fffbe6"),
  dusk: draw("#5b6a9a", "#262c49", "#f2b98a"),
  snow: draw("#dfe7ee", "#8b9dad", "#ffffff"),
} as const;

/** 一定加载不出来的地址，看占位用 */
export const FILES_BROKEN = "data:image/png;base64,broken";
