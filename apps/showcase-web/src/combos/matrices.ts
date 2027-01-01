/**
 * “组合”入口里的矩阵：同一个容器里放各种东西，换几种底色和状态，看放在一起对不对。
 * 键是 combos/matrices/ 里的文件名，不和组件、成品重名
 */
export const MATRICES = {
  "on-surfaces": "底色 × 控件",
  "in-rows": "行 × 前后放的东西",
  "in-cards": "卡片 × 几个位置",
  "in-bars": "顶部导航、公告条 × 放的东西",
  "in-fields": "输入框 × 前后放的东西",
  "with-badges": "徽标 × 放徽标的地方",
  "in-panels": "对话框、抽屉、大菜单 × 内容",
  "in-tables": "表格的单元格 × 放的东西",
} as const satisfies Record<string, string>;

/** 目录里矩阵这一组的名字 */
export const MATRIX_GROUP = "矩阵";
