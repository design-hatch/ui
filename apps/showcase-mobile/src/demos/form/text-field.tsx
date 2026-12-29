import { useRef, useState } from "react";
import type { FieldRef } from "@/components/ui/field";
import { TextField } from "@/components/ui/text-field";
import { Section } from "../../section";

export function TextFieldDemo() {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("138 0000 0000");
  // 选区号的弹层还没做，点一下换一个
  const [area, setArea] = useState("+86");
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
        action={{ label: "获取验证码", onPress: () => {} }}
      />
      <TextField
        ref={next}
        label="手机号"
        value={phone}
        onChangeText={setPhone}
        areaCode={{
          value: area,
          onPress: () => setArea(area === "+86" ? "+852" : "+86"),
        }}
        keyboardType="phone-pad"
        testID="phone"
      />
      <TextField
        label="手机号"
        value=""
        placeholder="请输入手机号"
        areaCode={{ value: "+86", onPress: () => {} }}
        error="请填写手机号"
      />
      <TextField label="邮箱" value="name@example.com" disabled />
      <TextField label="邮箱" value="name@example.com" readOnly />
    </Section>
  );
}
