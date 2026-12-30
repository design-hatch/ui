/**
 * 什么时候震：tick 是选择器滚过一格、索引条换字母；threshold 是下拉到可以松手、左滑过一半；
 * long-press 是长按弹出菜单；detect 是扫到码；success、error 是重要的提交成功和失败
 */
export type HapticMoment = "tick" | "threshold" | "long-press" | "detect" | "success" | "error";

// 这里现在只有类型。震动还在各套组件库的 haptics.ts 里，以后搬进本文件，规格见 docs/mobile/behavior.md。
// 单独一个入口：只有引用了它的应用才需要装 expo-haptics。

/** 项目自己的震动封装：收到时机，自己决定怎么震 */
export type HapticHandler = (moment: HapticMoment) => void;

/**
 * haptic(moment)：震一下。组件库在该震的时候调用；基础库里的手势自己不震，只通过回调告诉组件库到了时机。
 * 没登记过就用默认的：按规格里的表调用 expo-haptics 的系统预设，跟随手机的震动开关，设备不支持时忽略
 */
export type Haptic = (moment: HapticMoment) => void;

/** setHaptics(handler)：应用启动时登记自己的震动封装，之后 haptic 都交给它；传 null 换回默认的 */
export type SetHaptics = (handler: HapticHandler | null) => void;
