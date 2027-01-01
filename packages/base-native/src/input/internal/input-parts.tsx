/*
 * 几种输入部件共用的：包住输入框的框，和 Root 怎么把状态交给里面。
 *
 * 只在基础库里用，由 text-input、search-field、stepper、otp 转出需要的那几个。
 */

import { createContext, type ReactNode, use } from "react";
import { Pressable, type PressableProps } from "react-native";
import type { TextInputState } from "./use-text-input";

/** Root 里面的内容。要按状态画的写成函数，和 Pressable 的 children 一样 */
export type PartsChildren<State> = ReactNode | ((state: State) => ReactNode);

export function renderParts<State>(children: PartsChildren<State>, state: State): ReactNode {
  return typeof children === "function" ? children(state) : children;
}

/** 由各个 Root 提供 */
export const InputContext = createContext<TextInputState | null>(null);

/** 所在的 Root 里那个输入框 */
export function useInput(): TextInputState {
  const input = use(InputContext);
  if (!input) throw new Error("输入框的部件要写在 Root 里面");
  return input;
}

export type BoxProps = Omit<PressableProps, keyof TextInputState["box"]>;

/** 包住输入框的那个框，点里面任何地方都开始输入 */
export function Box(props: BoxProps) {
  const { box } = useInput();
  return <Pressable {...props} {...box} />;
}
