import { useState } from "react";
import { FormItem } from "@/components/ui/form-item";
import { OtpField } from "@/components/ui/otp-field";
import { toast } from "@/components/ui/toast";
import { Row } from "../../row";

export function OtpFieldDemo() {
  const [code, setCode] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState<string>();
  const noop = () => {};
  return (
    <>
      <Row label="未填写">
        <OtpField value={code} onValueChange={setCode} onComplete={() => toast.text("已填满")} />
      </Row>
      <Row label="已填写">
        <OtpField value="470912" onValueChange={noop} />
      </Row>
      <Row label="错误">
        <OtpField value="470912" onValueChange={noop} error />
      </Row>
      <Row label="禁用">
        <OtpField value="4709" onValueChange={noop} disabled />
      </Row>
      <Row label="在表单里">
        <FormItem label="验证码" description="试试 470912，其他的都算错" error={error}>
          <OtpField
            value={again}
            onValueChange={(next) => {
              setAgain(next);
              setError(undefined);
            }}
            onComplete={(value) => {
              if (value === "470912") toast.success("验证通过");
              else setError("验证码不对，请重新输入");
            }}
          />
        </FormItem>
      </Row>
    </>
  );
}
