import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Row } from "../row";

const CHANNELS = ["站内消息", "邮件", "短信"];

export function CheckboxDemo() {
  const [picked, setPicked] = useState<readonly string[]>(["邮件"]);
  const [agreed, setAgreed] = useState(false);
  const all = picked.length === CHANNELS.length;
  const noop = () => {};
  return (
    <>
      <Row label="一组">
        <div className="flex flex-col gap-2 pt-1">
          <Checkbox
            checked={all}
            indeterminate={picked.length > 0 && !all}
            onCheckedChange={(checked) => setPicked(checked ? CHANNELS : [])}
          >
            全部
          </Checkbox>
          {CHANNELS.map((channel) => (
            <Checkbox
              key={channel}
              checked={picked.includes(channel)}
              onCheckedChange={(checked) =>
                setPicked(
                  checked ? [...picked, channel] : picked.filter((item) => item !== channel),
                )
              }
              className="ml-6"
            >
              {channel}
            </Checkbox>
          ))}
        </div>
      </Row>
      <Row label="带说明、错误">
        <Checkbox
          checked={agreed}
          onCheckedChange={setAgreed}
          error={!agreed}
          description="同意后才能提交"
        >
          我已经核对过数据
        </Checkbox>
      </Row>
      <Row label="禁用">
        <Checkbox checked={false} disabled onCheckedChange={noop}>
          未选
        </Checkbox>
        <Checkbox checked disabled onCheckedChange={noop}>
          已选
        </Checkbox>
      </Row>
    </>
  );
}
