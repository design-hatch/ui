import { useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { usePressable } from "@ui/base-native/pressable";
import { ExpandIcon } from "@ui/mobile-soft/icons";
import { cx, useColor } from "@ui/mobile-soft/lib";
import { Text } from "@ui/mobile-soft/text";
import { type FieldRef, TextField } from "@ui/mobile-soft/text-field";
import { TextButton } from "@ui/mobile-soft/text-button";
import { Section } from "../../section";

export function TextFieldDemo() {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("138 0000 0000");
  // 选区号的弹层还没做，点一下换一个
  const [area, setArea] = useState("+86");
  const [code, setCode] = useState("");
  const next = useRef<FieldRef>(null);
  return (
    <Section title="文本框">
      <TextField
        label="邮箱"
        value={email}
        onChangeText={setEmail}
        helper="键盘上点“下一项”，跳到手机号"
        keyboardType="email-address"
        autoCapitalize="none"
        returnKeyType="next"
        // 跳过去时键盘不收起
        submitBehavior="submit"
        onSubmitEditing={() => next.current?.focus()}
        testID="email"
      />
      <TextField label="邮箱" value="name@example" error="邮箱格式不完整，请检查后重试" />
      <TextField label="邮箱" value="name@example.com" ok helper="可以使用" />
      <TextField
        label="验证码"
        value=""
        requirement="必填"
        trailing={<TextButton label="获取验证码" onPress={() => {}} />}
      />
      <TextField
        ref={next}
        label="手机号"
        value={phone}
        onChangeText={setPhone}
        leading={<DialCode value={area} onPress={() => setArea(area === "+86" ? "+852" : "+86")} />}
        keyboardType="phone-pad"
        testID="phone"
      />
      <TextField
        label="手机号"
        value=""
        placeholder="请输入手机号"
        leading={<DialCode value="+86" onPress={() => {}} />}
        error="请填写手机号"
      />
      <TextField label="邮箱" value="name@example.com" disabled />
      <TextField label="邮箱" value="name@example.com" readOnly />
      <TextField
        label="用类名定制"
        value={code}
        onChangeText={setCode}
        helper="圆角、底色和说明都是传进来的"
        classNames={{
          box: "min-h-18 px-6",
          shape: "rounded-soft-full",
          background: "bg-soft-brand-muted shadow-none",
          note: "text-center",
        }}
      />
    </Section>
  );
}

/** 手机号左边的区号，点按时打开选择器。区号是业务内容，由应用自己拼，放进文本框的 leading */
function DialCode({ value, onPress }: { value: string; onPress: () => void }) {
  const button = usePressable({ onPress });
  const iconColor = useColor("text-secondary");
  return (
    // 往框的边上补满，右边少补一些，不挡住输入框
    <Pressable {...button.props} hitSlop={{ top: 18, bottom: 18, left: 16, right: 6 }}>
      {({ pressed }) => (
        <View className="flex-row items-center gap-1.5">
          <View
            className={cx(
              "flex-row items-center gap-1.5 transition-opacity duration-100",
              pressed ? "opacity-60" : "opacity-100",
            )}
          >
            <Text className="text-soft-lg text-soft-text-primary">{value}</Text>
            <ExpandIcon size={16} color={iconColor} />
          </View>
          <View className="h-5 w-px bg-soft-border-default" />
        </View>
      )}
    </Pressable>
  );
}
