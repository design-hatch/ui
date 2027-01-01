/*
 * 基础库的输入框部件，补上项目自己的常规字重。文本框、多行文本和搜索框的 Root 里都放它。
 *
 * 不写在 Root 里面的输入框用 common/text 的 TextInput。
 */

import { Input as BaseInput, type InputProps } from "@ui/base-native/text-input";
import { useRegular } from "../common/text";

export function Input(props: InputProps) {
  return <BaseInput {...props} className={useRegular(props.className)} />;
}
