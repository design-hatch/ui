// 一块内容放在什么上面：容器写一个类名说明自己是哪种底，里面的组件读变量，自己换颜色。只有网页端用，移动端走 context。

/** page、surface、sunken、image、media 和移动端的 Surface 同名同义；raised 是浮起来的面板，brand 是实的品牌色 */
export const GROUNDS = ["page", "surface", "raised", "sunken", "image", "media", "brand"] as const;

/** 能用在哪、怎么用见 docs/conventions.md */
type GroundVariables = {
  /** 底色本身：叠着的头像外圈、固定的表头和列要和它一样 */
  ground: string;
  /** 直接压在上面的字 */
  "ground-text": string;
  /** 带框的输入 */
  "field-bg": string;
  "field-shadow": string;
  /** 输入框的占位文字 */
  "field-hint": string;
  /** 次要按钮 */
  "soft-bg": string;
  "soft-text": string;
  "soft-shadow": string;
  /** 次要按钮加载时的转圈 */
  "soft-spinner": string;
  /** 没有图的头像要换成的底。initial 是不用换，写成 bg-(--ui-avatar-bg,自己的颜色) */
  "avatar-bg": string;
  /**
   * 本来就是灰的小块：灰标签、灰徽标、头像组的“+N”。放在一样灰的底上看不见，要换成的底。
   * initial 是不用换，写成 bg-(--ui-neutral-bg,自己的颜色)
   */
  "neutral-bg": string;
  /** 有颜色的标签要换成的底，initial 是不用换 */
  "tag-bg": string;
  /** 进度条、滑块的轨道要换成的颜色，initial 是不用换 */
  "track-bg": string;
  /** 比底色深一点，深色下比底色亮一点 */
  "skeleton-bg": string;
};

const NO_SHADOW = "0 0 #0000";

/** 每种底都把变量写全：深浅两种底一层套一层时，以最近的一层为准，不会留下外面那层的值 */
function valuesOf(shadow: string): Record<(typeof GROUNDS)[number], GroundVariables> {
  const page: GroundVariables = {
    ground: "var(--color-ui-bg-page)",
    "ground-text": "var(--text-color-ui-text-primary)",
    "field-bg": "var(--color-ui-bg-surface)",
    "field-shadow": shadow,
    "field-hint": "var(--text-color-ui-text-tertiary)",
    "soft-bg": "var(--color-ui-bg-raised)",
    "soft-text": "var(--text-color-ui-text-primary)",
    "soft-shadow": shadow,
    "soft-spinner": "var(--text-color-ui-text-secondary)",
    "avatar-bg": "var(--color-ui-bg-surface)",
    "neutral-bg": "initial",
    "tag-bg": "initial",
    "track-bg": "initial",
    "skeleton-bg": "var(--color-ui-border-subtle)",
  };
  const surface: GroundVariables = {
    ground: "var(--color-ui-bg-surface)",
    "ground-text": "var(--text-color-ui-text-primary)",
    "field-bg": "var(--color-ui-bg-sunken)",
    "field-shadow": NO_SHADOW,
    "field-hint": "var(--text-color-ui-text-secondary)",
    "soft-bg": "var(--color-ui-brand-muted)",
    "soft-text": "var(--text-color-ui-brand-text)",
    "soft-shadow": NO_SHADOW,
    "soft-spinner": "var(--color-ui-border-selected)",
    "avatar-bg": "initial",
    "neutral-bg": "initial",
    "tag-bg": "initial",
    "track-bg": "initial",
    "skeleton-bg": "var(--color-ui-border-subtle)",
  };
  return {
    page,
    surface,
    raised: {
      ...surface,
      ground: "var(--color-ui-bg-raised)",
      "skeleton-bg": "var(--color-ui-border-default)",
    },
    sunken: {
      ...page,
      ground: "var(--color-ui-bg-sunken)",
      "soft-bg": surface["soft-bg"],
      "soft-text": surface["soft-text"],
      "soft-shadow": NO_SHADOW,
      "soft-spinner": surface["soft-spinner"],
      "neutral-bg": "var(--color-ui-bg-surface)",
      "track-bg": "var(--color-ui-border-default)",
      "skeleton-bg": "var(--color-ui-border-default)",
    },
    // 图片没有一种固定的底色，要和底色一样的地方用白的
    image: { ...page, ground: "var(--color-ui-bg-surface)" },
    media: {
      ...page,
      ground: "var(--color-ui-bg-media)",
      "ground-text": "var(--color-ui-text-on-media)",
    },
    brand: {
      ...page,
      ground: "var(--color-ui-brand-solid)",
      "ground-text": "var(--text-color-ui-brand-on-solid)",
      "neutral-bg": "var(--color-ui-bg-surface)",
      "tag-bg": "var(--color-ui-bg-surface)",
    },
  };
}

/**
 * 生成 ground-ui-page 这几个类名，和没写类名时的默认值。shadow 是 shadow-sm 的值。
 * 各端要多加变量时，在自己的 theme.css 里写同名的 @utility，Tailwind 会合成一个
 */
export function buildGrounds(prefix: string, shadow: string): string {
  const values = valuesOf(shadow);
  const lines = (ground: (typeof GROUNDS)[number], indent: string) =>
    Object.entries(values[ground])
      .map(([name, value]) => `${indent}--${prefix}-${name}: ${value};\n`)
      .join("");
  const utilities = GROUNDS.map(
    (ground) => `@utility ground-${prefix}-${ground} {\n${lines(ground, "  ")}}\n\n`,
  ).join("");
  // 放在 base 层，类名才盖得住；.dark 也写，深色套在里面一层时颜色才对
  return `@layer base {\n  :root,\n  .dark {\n${lines("page", "    ")}  }\n}\n\n${utilities}`;
}
