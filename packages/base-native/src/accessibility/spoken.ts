import { type AccessibilityState, Platform } from "react-native";
import { type SpokenState, spokenStateOn } from "./internal/spoken-text";

export { setSpokenText, type SpokenState, type SpokenText } from "./internal/spoken-text";

/**
 * 按钮这类控件的读屏状态，value 是它当前的内容。结果展开到读屏会念的那个元素上。
 * iOS 上 React Native 会把“忙碌”和“展开”念成英文，改成自己写的文字，放在 value 后面；其他状态和 Android 由系统念。
 * 自己写的文字用 setSpokenText 换
 */
export function spokenState(state: AccessibilityState, value?: string): SpokenState {
  return spokenStateOn(Platform.OS, state, value);
}
