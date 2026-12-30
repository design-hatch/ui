import { useState } from "react";
import { PasswordField } from "@ui/mobile-soft/password-field";
import { Section } from "../../../section";

export function PasswordFieldDemo() {
  const [password, setPassword] = useState("");
  const [filled, setFilled] = useState("example-pass");
  const [short, setShort] = useState("1234");
  return (
    <Section title="密码框">
      <PasswordField
        label="密码"
        value={password}
        onChangeText={setPassword}
        helper="至少 8 位"
        requirement="必填"
        testID="password"
      />
      <PasswordField label="密码" value={filled} onChangeText={setFilled} helper="至少 8 位" />
      <PasswordField
        label="密码"
        value={short}
        onChangeText={setShort}
        error={short.length < 8 ? "密码至少需要 8 位" : undefined}
      />
      <PasswordField label="密码" value="example-pass" disabled />
    </Section>
  );
}
