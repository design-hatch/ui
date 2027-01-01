/** 颜色都写成 #rrggbb */
type Palette = Record<50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950, string>;

type Brand = {
  title: string;
  /** 不写就是主题里默认的蓝色 */
  palette?: Palette;
  /** 亮的品牌色：按钮用浅一些的底色和深色的字，白字压在上面看不清 */
  bright?: boolean;
};

/**
 * 示例应用能换的几套品牌色。绿、紫每一级的明度和默认的蓝色相同，只换了色相；橙色和 ui-demo 用的是同一套。
 * 改了以后运行 pnpm test，会按 design/foundations/README.md“换肤”检查对比度
 */
export const BRANDS = {
  blue: { title: "蓝色（默认）" },
  green: {
    title: "绿色",
    palette: {
      50: "#f2f9f5",
      100: "#e1f2e7",
      200: "#c6e5d2",
      300: "#9ad4b1",
      400: "#56bc86",
      500: "#009f63",
      600: "#008451",
      700: "#026940",
      800: "#015130",
      900: "#013c23",
      950: "#002513",
    },
  },
  purple: {
    title: "紫色",
    palette: {
      50: "#f7f5fd",
      100: "#efeafd",
      200: "#e0d6fa",
      300: "#cbb8f8",
      400: "#b08ff4",
      500: "#9762ec",
      600: "#7f48d0",
      700: "#6639a8",
      800: "#4f2b84",
      900: "#3a1e64",
      950: "#241041",
    },
  },
  orange: {
    title: "橙色",
    bright: true,
    palette: {
      50: "#fff5ed",
      100: "#ffe8d5",
      200: "#ffcfaa",
      300: "#ffae74",
      400: "#ff8a3d",
      500: "#f26c17",
      600: "#d95408",
      700: "#a83c06",
      800: "#862f0b",
      900: "#6b270d",
      950: "#3a1204",
    },
  },
  yellow: {
    title: "黄色",
    bright: true,
    palette: {
      50: "#fffbe6",
      100: "#fff4c5",
      200: "#ffe999",
      300: "#ffd95f",
      400: "#fcc618",
      500: "#eeae06",
      600: "#ab7306",
      700: "#845505",
      800: "#684103",
      900: "#4f3006",
      950: "#2f1a02",
    },
  },
} satisfies Record<string, Brand>;

export type BrandName = keyof typeof BRANDS;

/** 换成这套品牌色要覆盖哪些变量，和项目换肤时写的一样，见 docs/theming.md */
export function brandVariables({ palette, bright }: Brand): Record<`--${string}`, string> {
  if (!palette) return {};
  return {
    ...Object.fromEntries(
      Object.entries(palette).map(([step, color]) => [`--soft-palette-brand-${step}`, color]),
    ),
    ...(bright && {
      "--color-soft-brand-solid": palette[400],
      "--color-soft-brand-solid-hover": palette[300],
      "--color-soft-brand-solid-pressed": palette[500],
      "--color-soft-brand-on-solid": palette[950],
    }),
  };
}
