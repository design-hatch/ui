import { useEffect } from "react";
import { AccessibilityInfo } from "react-native";

/**
 * 画面上出现一段话时，让读屏念一遍，例如对话框里没做成的原因。text 变了再念一次；不该念的时候传 undefined。
 * 等读屏把手头的念完再念，不打断刚点的按钮。
 * 只用在“出现了就要念”的地方；由操作直接引起、和画面上的文字不对应的，在操作里自己念
 */
export function useAnnounce(text: string | undefined): void {
  useEffect(() => {
    if (text !== undefined) {
      AccessibilityInfo.announceForAccessibilityWithOptions(text, { queue: true });
    }
  }, [text]);
}
