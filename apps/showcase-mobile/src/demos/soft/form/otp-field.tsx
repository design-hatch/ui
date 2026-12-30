import { useState } from "react";
import { OtpField } from "@ui/mobile-soft/otp-field";
import { Section } from "../../../section";

export function OtpFieldDemo() {
  const [code, setCode] = useState("");
  const [done, setDone] = useState(false);
  const [wrong, setWrong] = useState("470369");
  return (
    <Section title="验证码">
      <OtpField
        value={code}
        onChangeText={(value) => {
          setCode(value);
          setDone(false);
        }}
        onComplete={() => setDone(true)}
        helper={done ? "正在验证" : "验证码已发送"}
        testID="otp"
      />
      <OtpField
        value={wrong}
        onChangeText={setWrong}
        error={wrong === "470369" ? "验证码不对，请重新输入" : undefined}
        helper="58 秒后可重新发送"
      />
      <OtpField label="4 位验证码" length={4} value="47" />
    </Section>
  );
}
