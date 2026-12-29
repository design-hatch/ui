import { useState } from "react";
import { OtpField } from "@/components/ui/otp-field";
import { White } from "../../row";
import { submitted, Surfaces } from "../../surfaces";

export function OtpFieldDemo() {
  const [result, setResult] = useState("填满后自动提交");
  return (
    <div className="flex flex-col gap-8">
      <Surfaces>
        {(on) => (
          <>
            <OtpField on={on} description="58 秒后可重新发送" />
            <OtpField on={on} defaultValue="470" description="58 秒后可重新发送" />
            <OtpField on={on} defaultValue="470295" description="正在验证" readOnly />
            <OtpField on={on} defaultValue="470295" error="验证码不对，请重新输入" />
            <OtpField on={on} defaultValue="470295" description="58 秒后可重新发送" disabled />
            <OtpField on={on} length={4} description="4 位" />
          </>
        )}
      </Surfaces>
      <White>
        <form
          className="max-w-90"
          onSubmit={(event) => {
            event.preventDefault();
            setResult(submitted(event.currentTarget));
          }}
        >
          <OtpField on="panel" name="code" description={result} />
        </form>
      </White>
    </div>
  );
}
