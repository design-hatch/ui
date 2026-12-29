import { MB } from "../layouts/file-size";
import type { Release } from "../layouts/update-window";

/** 现在用的版本 */
export const VERSION = "2.4.0";
export const BUILD = "1024";

export const RELEASE: Release = {
  version: "2.5.0",
  notes: [
    "可以把标签拖到左右两边分屏",
    "表格能一次修改多行的状态",
    "大文件夹打开更快",
    "修复了几处深色外观下看不清的文字",
  ],
};

/** 安装包的大小 */
export const UPDATE_SIZE = 77 * MB;
