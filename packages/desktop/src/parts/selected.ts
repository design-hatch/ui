// 选中的一项里面的东西怎么换颜色。现在在哪一项用 lib.ts 的 currentSelected

/** 现在在的那一项里的图标，和 currentSelected 一起用 */
export const currentSelectedIcon =
  "text-ui-brand-on-solid in-data-window-inactive:text-ui-text-secondary";

/** 选中的内容：表格行、列表项、文件。同一个元素上另写 data-picked。里面的头像、标签跟着底色自己换 */
export const contentSelected =
  "bg-ui-brand-muted ground-ui-picked in-data-window-inactive:bg-ui-bg-sunken in-data-window-inactive:ground-ui-idle";

/** 选中的内容里的图标，和 contentSelected 一起用 */
export const contentSelectedIcon =
  "text-ui-brand-text in-data-window-inactive:text-ui-text-secondary";
