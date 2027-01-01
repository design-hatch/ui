import catalog from "../../../packages/desktop/catalog.ts";
import { PRODUCTS } from "../src/combos/products.ts";

// 组件名和设计稿画板名的对照，给 compare.ts 找图用。

/** 画板名和组件标题不一样的：几个组件画在同一张画板上，或者画板用了另一个叫法 */
const DIFFERENT: Readonly<Record<string, string>> = {
  "menu-bar": "应用菜单",
  "select-field": "下拉选择",
  "option-panel": "下拉选择",
  "date-field": "日期时间",
  calendar: "日期时间",
  "color-field": "颜色选择",
  "color-panel": "颜色选择",
  "list-item": "列表",
  "avatar-group": "头像",
  "transfer-panel": "传输进度",
  "progress-ring": "进度条",
  spinner: "加载",
};

const boardOf = (name: string, title: string) => ({
  name,
  board: DIFFERENT[name] ?? title.split(" ")[0] ?? title,
});

/** 全部组件、成品和它们的画板。标题写成“按钮 Button”，前面的就是画板名 */
export const COMPONENTS = [
  ...Object.values(catalog.groups).flatMap(({ components }) =>
    Object.entries<{ title: string }>(components).map(([name, { title }]) => boardOf(name, title)),
  ),
  ...Object.values<Record<string, string>>(PRODUCTS).flatMap((items) =>
    Object.entries(items).map(([name, title]) => boardOf(name, title)),
  ),
];
