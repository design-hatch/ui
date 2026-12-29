import { useState } from "react";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FormItem } from "@/components/ui/form-item";
import { TextField } from "@/components/ui/text-field";
import { Row } from "../../row";

export function AccordionDemo() {
  const [mail, setMail] = useState(true);
  const [open, setOpen] = useState<string[]>([]);
  const [host, setHost] = useState("");
  const [failed, setFailed] = useState(false);
  return (
    <>
      <Row label="只展开一项">
        <Accordion defaultValue={["notice"]} className="w-130">
          <AccordionItem value="notice" title="通知设置">
            展开后显示的内容，可以是一段文字，也可以放表单或列表。
          </AccordionItem>
          <AccordionItem value="safety" title="安全设置">
            展开这一项时，上面那项会收起。
          </AccordionItem>
          <AccordionItem value="advanced" title="高级设置">
            一般不用改。
          </AccordionItem>
          <AccordionItem value="off" title="不能展开" disabled>
            看不到。
          </AccordionItem>
        </Accordion>
      </Row>
      <Row label="能展开几项">
        <Accordion multiple defaultValue={["remind"]} className="w-130">
          <AccordionItem value="remind" title="提醒方式" extra={mail ? "已开启 1 项" : "没有开启"}>
            <Checkbox checked={mail} onCheckedChange={setMail}>
              每天 9:00 发到邮箱
            </Checkbox>
          </AccordionItem>
          <AccordionItem value="more" title="更多选项" extra="补充">
            第二段内容。
          </AccordionItem>
        </Accordion>
      </Row>
      <Row label="出错时自动展开">
        <form
          noValidate
          className="flex w-130 flex-col items-start gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            setFailed(!host);
            if (!host) setOpen(["server"]);
          }}
        >
          <Accordion value={open} onValueChange={setOpen} keepMounted className="w-full">
            <AccordionItem value="server" title="邮件服务器">
              <FormItem
                label="地址"
                required
                error={failed && !host ? "填写服务器地址" : undefined}
              >
                <TextField value={host} onValueChange={setHost} placeholder="mail.example.com" />
              </FormItem>
            </AccordionItem>
          </Accordion>
          <Button type="submit">保存</Button>
        </form>
      </Row>
    </>
  );
}
