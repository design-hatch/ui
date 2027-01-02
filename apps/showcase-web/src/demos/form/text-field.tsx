import { Mail } from "lucide-react";
import { useState } from "react";
import { Button } from "@ui/web/button";
import { TextField } from "@ui/web/text-field";
import { White } from "../../row";
import { submitted, Surfaces } from "../../surfaces";

export function TextFieldDemo() {
  const [email, setEmail] = useState("name@example");
  const [result, setResult] = useState("");
  const complete = /^\S+@\S+\.\S+$/.test(email);
  return (
    <div className="flex flex-col gap-8">
      <Surfaces>
        <TextField label="邮箱" placeholder="请输入邮箱" description="用于接收回复" />
        <TextField label="邮箱" defaultValue="name@example.com" description="用于接收回复" />
        <TextField
          label="邮箱"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onValueChange={setEmail}
          description="改对以后，错误就换回说明"
          error={!complete && "邮箱格式不完整，请检查后重试"}
        />
        <TextField
          label="邮箱"
          defaultValue="name@example.com"
          description="用于接收回复"
          disabled
        />
        <TextField
          label="邮箱"
          defaultValue="name@example.com"
          description="用于接收回复"
          readOnly
        />
        <TextField
          label="带图标，必填，没有说明"
          icon={<Mail />}
          placeholder="请输入邮箱"
          required
        />
        <TextField
          label="前后放别的"
          leading="https://"
          trailing=".example.com"
          placeholder="team"
          description="点前后的字，也停到输入框里"
        />
        <TextField
          label="圆头，右边放按钮"
          hideLabel
          placeholder="你的邮箱"
          trailing={<Button className="-mr-3">订阅</Button>}
          classNames={{ box: "h-14 rounded-ui-full", input: "pl-5" }}
        />
      </Surfaces>
      <White>
        <form
          className="flex max-w-90 flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            setResult(submitted(event.currentTarget));
          }}
          onReset={() => setResult("")}
        >
          <TextField label="姓名" name="name" autoComplete="name" required />
          <TextField
            label="手机号"
            name="tel"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="138 0000 0000"
          />
          <div className="flex gap-3">
            <Button type="submit">提交</Button>
            <Button type="reset" variant="secondary">
              重置
            </Button>
          </div>
          <output className="text-ui-sm whitespace-pre-wrap text-ui-text-secondary">
            {result}
          </output>
        </form>
      </White>
    </div>
  );
}
