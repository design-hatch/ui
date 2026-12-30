import type { AccessibilityProps, AccessibilityState } from "react-native";

// 读屏状态里能算的部分，和默认念的文字。不引用会在 Node 里加载不了的包，test/ 里直接测。

/** 基础库自己念的文字。只有 iOS 用得到：Android 上这几种状态由系统念 */
export type SpokenText = {
  /** 正在进行，默认“进行中” */
  busy: string;
  /** 已经展开，默认“已展开” */
  expanded: string;
  /** 已经收起，默认“已收起” */
  collapsed: string;
};

const DEFAULT_TEXT: SpokenText = { busy: "进行中", expanded: "已展开", collapsed: "已收起" };
let spoken = DEFAULT_TEXT;

/**
 * 换掉默认念的文字，例如应用是别的语言。应用启动时调用一次，换语言时再调用；没写的几项用默认的。
 * 整个应用共用一份，几套组件库念的都跟着换
 */
export function setSpokenText(text: Partial<SpokenText>): void {
  spoken = { ...DEFAULT_TEXT, ...text };
}

export type SpokenState = Pick<AccessibilityProps, "accessibilityState" | "accessibilityValue">;

/** spokenState 在某个系统上的结果，os 是 Platform.OS */
export function spokenStateOn(
  os: string,
  { busy, expanded, ...state }: AccessibilityState,
  value?: string,
): SpokenState {
  const ios = os === "ios";
  const text = [
    value,
    ios && busy && spoken.busy,
    ios && expanded !== undefined && (expanded ? spoken.expanded : spoken.collapsed),
  ]
    .filter(Boolean)
    .join("，");
  return {
    accessibilityState: ios ? state : { ...state, busy, expanded },
    accessibilityValue: text ? { text } : undefined,
  };
}
