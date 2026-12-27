import { useState } from "react";
import { Pressable } from "react-native";
import { InputField, type InputFieldProps } from "@/components/ui/field";
import { EyeIcon, EyeOffIcon } from "@/components/ui/icons";
import { useColor } from "@/components/ui/lib";

/** 可以粘贴，也认得密码管理器。注册和改密码时把 autoComplete 改成 new-password */
export type PasswordFieldProps = Omit<InputFieldProps, "secureTextEntry" | "readOnly">;

/** 密码框 PasswordField：默认隐藏，点右侧的眼睛切换 */
export function PasswordField(props: PasswordFieldProps) {
  const { label, disabled = false } = props;
  const [visible, setVisible] = useState(false);
  const iconColor = useColor(disabled ? "text-disabled" : "text-secondary");
  const Icon = visible ? EyeIcon : EyeOffIcon;

  return (
    <InputField
      autoCapitalize="none"
      autoCorrect={false}
      autoComplete="current-password"
      {...props}
      secureTextEntry={!visible}
      trailing={() => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${visible ? "隐藏" : "显示"}${label}`}
          accessibilityState={{ disabled }}
          disabled={disabled}
          hitSlop={14}
          onPress={() => setVisible(!visible)}
        >
          <Icon size={20} color={iconColor} />
        </Pressable>
      )}
    />
  );
}
