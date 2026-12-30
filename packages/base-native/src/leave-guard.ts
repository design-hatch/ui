/** ask 是离开前先问，block 是现在不能走（例如正在提交），allow 是直接走 */
export type LeaveGuardMode = "allow" | "ask" | "block";

// 这里现在只有类型。离开提醒还在各套组件库的 use-leave-guard.ts 里，以后搬进本文件，规格见 docs/mobile/behavior.md。
// 单独一个入口：它依赖 expo-router，用别的导航库的应用不引用它，照着写一份。

export type LeaveGuard = {
  /** 用户想走、被拦下来了，正等着回答：这时显示“要离开吗”的对话框 */
  asking: boolean;
  /** 用户选了留下 */
  stay: () => void;
  /** 用户选了离开：接着做刚才被拦下的那一步 */
  leave: () => void;
  /** 不用再问，直接去别的页面，例如提交成功以后。go 里写怎么去 */
  leaveBy: (go: () => void) => void;
};

/**
 * useLeaveGuard(mode)：点返回、从左边缘右滑、按 Android 返回键都会拦下来。
 * block 时不会有任何提示，页面上的返回按钮要同时画成禁用，不然点了没反应，像卡住了
 */
export type UseLeaveGuard = (mode: LeaveGuardMode) => LeaveGuard;
