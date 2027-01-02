/*
 * 包住输入框的那个框：点里面任何地方都开始输入。规格见 docs/mobile/behavior.md。
 *
 * 框和输入框靠 context 连起来：text.tsx 的 TextInput 把自己交给外面的 InputGroup，不用使用方传 ref。
 * 对外从 common/field.tsx 给出。写在这里是因为 field.tsx 要引用 text.tsx，放在那边会互相引用。
 */

import { usePressable } from "@ui/base-native/pressable";
import type { InputInstance } from "@ui/base-native/text-input";
import { createContext, type Ref, type RefObject, use, useImperativeHandle, useRef } from "react";
import { Pressable, type PressableProps } from "react-native";

/** 框里现在能输入的那个输入框。不在框里时是 null */
const InputGroupContext = createContext<RefObject<InputInstance | null> | null>(null);

export type InputGroupProps = Omit<
  PressableProps,
  "disabled" | "hitSlop" | "onLayout" | "onPress"
> & {
  /** 禁用：点了不会开始输入。只管框，里面的输入框和按钮要各自禁用。默认不禁用 */
  disabled?: boolean;
};

/** 输入框外面的框，里面还有标签、图标、按钮时用。点任何地方都让里面的 TextInput 开始输入，只放一个。底色和描边用 FieldSurface、FieldOutline 画 */
export function InputGroup({ disabled, ...props }: InputGroupProps) {
  const input = useRef<InputInstance>(null);
  // 左右已经够宽，点按区域只补上下
  const press = usePressable({ onPress: () => input.current?.focus(), disabled, packed: true });
  return (
    <InputGroupContext value={input}>
      <Pressable {...props} {...press.props} />
    </InputGroupContext>
  );
}

/** 把输入框交给外面的 InputGroup，返回值写在输入框的 ref 上。不能填的时候不交，点框就没有反应 */
export function useGroupedInput(
  ref: Ref<InputInstance> | undefined,
  editable: boolean,
): RefObject<InputInstance | null> {
  const own = useRef<InputInstance>(null);
  useImperativeHandle(ref, () => own.current as InputInstance, []);
  useImperativeHandle<InputInstance | null, InputInstance | null>(
    use(InputGroupContext),
    () => (editable ? own.current : null),
    [editable],
  );
  return own;
}
