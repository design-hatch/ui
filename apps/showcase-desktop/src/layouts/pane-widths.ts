// 能拖宽的几栏各多宽，窗口窄的时候最宽只能到多少。不依赖界面，测试直接加载这个文件

/** 最窄、默认、最宽，数字照设计说明 */
export type PaneWidths = readonly [min: number, normal: number, max: number];
export const SIDEBAR: PaneWidths = [200, 208, 280];
export const LIST: PaneWidths = [260, 304, 360];
export const INSPECTOR: PaneWidths = [240, 288, 320];

/** 卡片之间和窗口四周的缝 */
export const GAP = 12;
/** 内容最少要留多宽：平时 480，三栏里的详情 400 */
export const CONTENT = 480;
export const DETAIL = 400;

/** 这一栏现在最宽能到多少：旁边的内容要留够。连最窄都放不下时就是最窄 */
export function paneMax(
  [min, , max]: PaneWidths,
  {
    window,
    sidebar = 0,
    rest,
  }: {
    /** 窗口多宽 */
    window: number;
    /** 左边的侧边栏现在多宽，没有或者说的就是它自己时是 0 */
    sidebar?: number;
    /** 这一栏旁边最少要留多宽 */
    rest: number;
  },
): number {
  const room = window - GAP * 2 - (sidebar && sidebar + GAP) - GAP - rest;
  return Math.max(min, Math.min(max, room));
}
