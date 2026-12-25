import { useState } from "react";
import { TextField } from "@/components/ui/text-field";
import { Section } from "../section";

export function TextFieldDemo() {
  const [email, setEmail] = useState("");
  return (
    <Section title="文本框">
      <TextField
        label="邮箱"
        value={email}
        onChangeText={setEmail}
        helper="用于接收通知"
        keyboardType="email-address"
        autoCapitalize="none"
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
      <TextField label="邮箱" value="name@example.com" disabled />
      <TextField label="邮箱" value="name@example.com" readOnly />
    </Section>
  );
}
