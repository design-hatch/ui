import { usePressable } from "@ui/base-native/pressable";
import { useToggle } from "@ui/base-native/toggle";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { InputField, type InputFieldProps } from "../parts/field-box";
import { EyeIcon, EyeOffIcon } from "../common/icons";
import { useColor } from "../common/lib";

/** 可以粘贴，也认得密码管理器。注册和改密码时把 autoComplete 改成 new-password */
export type PasswordFieldProps = Omit<InputFieldProps, "secureTextEntry" | "readOnly">;

/** 密码框 PasswordField：默认隐藏，点右侧的眼睛切换 */
export function PasswordField(props: PasswordFieldProps) {
  const { label, disabled = false } = props;
  const [visible, setVisible] = useState(false);
  const iconColor = useColor(disabled ? "text-disabled" : "text-secondary");
  const Icon = visible ? EyeIcon : EyeOffIcon;
  const toggle = useToggle(visible, setVisible);
  const eye = usePressable({
    label: `${visible ? "隐藏" : "显示"}${label}`,
    disabled,
    onPress: toggle,
  });

  return (
    <InputField
      autoCapitalize="none"
      autoCorrect={false}
      autoComplete="current-password"
      {...props}
      secureTextEntry={!visible}
      trailing={() => (
        <Pressable {...eye.props}>
          {/* 图标不接触摸：睁眼和闭眼是两个图标，按着时换掉，Android 上这一下就丢了 */}
          <View pointerEvents="none">
            <Icon size={20} color={iconColor} />
          </View>
        </Pressable>
      )}
    />
  );
}
