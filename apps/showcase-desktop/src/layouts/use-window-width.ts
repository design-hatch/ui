import { useWindowWidth } from "@ui/desktop/platform";

/** 窗口窄于多少时怎么收，数字只写在这里。只差样式的用容器查询，例如 @max-[750px]/window: */
const LIMITS = {
  /** 开着检查器时，侧边栏和检查器先压到最窄 */
  panes: 1024,
  /** 压到最窄还放不下，收起检查器 */
  inspector: 968,
  /** 侧边栏收成图标栏，放文件树、大纲的直接关掉 */
  sidebar: 900,
  /** 左右放着两份文档，各要留 480，大纲早一点关 */
  split: 1208,
  /** 藏起次要的列，Windows 标题栏的搜索框收窄 */
  columns: 750,
  /** 三栏多一列，侧边栏要早一点收 */
  threeColumns: 920,
  /** 三栏里列表和详情一次只看一个 */
  oneAtATime: 790,
} as const;

/** 窗口是不是窄到要收起这一样了。只在跨过那个宽度时重新渲染，拖着改大小时不会每一像素画一遍 */
export const useNarrow = (what: keyof typeof LIMITS): boolean =>
  useWindowWidth((width) => width < LIMITS[what]);
