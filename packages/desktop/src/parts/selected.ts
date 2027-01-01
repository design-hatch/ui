// 选中的一项里面的东西怎么换颜色。现在在哪一项用 lib.ts 的 currentSelected

/** 现在在的那一项里的图标，和 currentSelected 一起用 */
export const currentSelectedIcon =
  "text-ui-brand-on-solid in-data-window-inactive:text-ui-text-secondary";

/** 选中的内容：表格行、列表项、文件。同一个元素上另写 data-picked */
export const contentSelected = "bg-ui-brand-muted in-data-window-inactive:bg-ui-bg-sunken";

/** 选中的内容里的图标，和 contentSelected 一起用 */
export const contentSelectedIcon =
  "text-ui-brand-text in-data-window-inactive:text-ui-text-secondary";

/** 选中的行里，头像、有颜色的标签换白底，不然和行的底色混在一起。窗口失去焦点时换回来 */
export const onPicked = "not-in-data-window-inactive:in-data-picked:bg-ui-bg-surface";
