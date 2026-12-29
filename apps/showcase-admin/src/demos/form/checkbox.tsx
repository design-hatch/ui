import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { FormItem } from "@/components/ui/form-item";
import { Row } from "../../row";

const CHANNELS = ["站内消息", "邮件", "短信"];

export function CheckboxDemo() {
  const [picked, setPicked] = useState<readonly string[]>(["邮件"]);
  const [agreed, setAgreed] = useState(false);
  const [ways, setWays] = useState<readonly string[]>([]);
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
      <Row label="在表单里">
        <FormItem
          label="通知方式"
          required
          description="可以选几种"
          error={ways.length === 0 ? "请至少选一种" : undefined}
        >
          <div role="group" aria-label="通知方式" className="flex flex-col gap-2">
            {CHANNELS.map((channel) => (
              <Checkbox
                key={channel}
                checked={ways.includes(channel)}
                onCheckedChange={(checked) =>
                  setWays(checked ? [...ways, channel] : ways.filter((item) => item !== channel))
                }
                description={channel === "短信" ? "每条收费" : undefined}
              >
                {channel}
              </Checkbox>
            ))}
          </div>
        </FormItem>
      </Row>
    </>
  );
}
