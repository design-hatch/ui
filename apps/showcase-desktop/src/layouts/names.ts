import type { ComponentType } from "react";

/** 设计稿 desktop-layouts.pen 里的全部布局和状态，名字和窗口的图层名一致，顺序照设计说明的“布局”表 */
export const LAYOUTS = {
  主窗口: ["单栏", "双栏", "三栏", "带检查器", "首次加载", "失去焦点"],
  窗口缩放: ["最小", "常规", "全屏"],
  系统差异: ["macOS", "Windows", "对照"],
  启动: ["启动画面", "欢迎页", "首次引导_1", "首次引导_3"],
  账号: ["登录", "密码错误", "等待浏览器", "切换账号"],
  内容: ["批量选择", "右键菜单", "详情", "文件管理", "拖入文件", "媒体库"],
  会话: ["聊天", "连接中断", "通知中心"],
  编辑器: ["文档", "查找和替换", "没保存", "画布", "分屏", "命令面板"],
  偏好设置: ["常规", "快捷键", "搜索设置"],
  小窗口: ["托盘菜单", "托盘面板", "悬浮窗", "快速输入"],
  系统: ["有新版本", "正在下载", "关于", "权限引导", "恢复"],
  异常: ["空状态", "没有结果", "没有权限", "离线", "加载失败", "同步冲突"],
} as const;

type Layouts = typeof LAYOUTS;

/** 画板的全名，例如“主窗口_双栏”。写错时类型检查会报出来 */
export type ScreenName = {
  [Layout in keyof Layouts]: `${Layout}_${Layouts[Layout][number]}`;
}[keyof Layouts];

/** 全部 53 屏，按上面的顺序 */
export const SCREEN_NAMES = Object.entries(LAYOUTS).flatMap(([layout, states]) =>
  states.map((state) => `${layout}_${state}` as ScreenName),
);

export const isScreenName = (name: string): name is ScreenName =>
  (SCREEN_NAMES as readonly string[]).includes(name);

/** 一屏的地址，给侧边栏、面包屑这类链接用 */
export const layoutHref = (name: ScreenName) => `/layout/${name}`;

/** screens/ 里每个登记文件的默认导出：键是屏名，值是组件 */
export type Screens = Partial<Record<ScreenName, ComponentType>>;
