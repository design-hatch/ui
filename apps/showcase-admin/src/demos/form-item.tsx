import { useState } from "react";
import { FormItem } from "@/components/ui/form-item";
import { Switch } from "@/components/ui/switch";
import { TextField } from "@/components/ui/text-field";
import { Row } from "../row";

export function FormItemDemo() {
  const [email, setEmail] = useState("zhangsan@");
  const [on, setOn] = useState(true);
  const wrong = !/^\S+@\S+\.\S+$/.test(email);
  return (
    <>
      <Row label="标签在上">
        <FormItem label="名称" required description="会显示在报表里" className="w-80">
          <TextField placeholder="请输入名称" />
        </FormItem>
      </Row>
      <Row label="错误">
        <FormItem
          label="邮箱"
          help="用来接收审批提醒"
          error={wrong ? "请输入完整的邮箱地址" : undefined}
          className="w-80"
        >
          <TextField value={email} onValueChange={setEmail} />
        </FormItem>
      </Row>
      <Row label="标签在左">
        <div className="flex w-100 flex-col gap-4">
          <FormItem label="联系电话" layout="left" optional>
            <TextField placeholder="请输入电话" />
          </FormItem>
          <FormItem label="接收通知" layout="left" description="关闭后只在站内提醒">
            <Switch checked={on} onCheckedChange={setOn} className="my-1" />
          </FormItem>
        </div>
      </Row>
    </>
  );
}
