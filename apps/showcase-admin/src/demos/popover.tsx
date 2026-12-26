import { CircleQuestionMark } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { IconButton } from "@/components/ui/icon-button";
import { PersonInfo, Popover } from "@/components/ui/popover";
import { toast } from "@/components/ui/toast";
import { Row } from "../row";

const text = "text-ui-sm text-ui-text-secondary";

export function PopoverDemo() {
  const [open, setOpen] = useState(false);
  const [mine, setMine] = useState(false);
  return (
    <>
      <Row label="通用">
        <Popover trigger={<Button variant="outline">点击打开</Button>} title="标题">
          <p className={text}>内容放什么都行，不写死高度。</p>
        </Popover>
        <Popover
          trigger={<IconButton icon={CircleQuestionMark} label="怎么算" tooltip={false} />}
          title="金额怎么算"
          openOnHover
          side="right"
          align="start"
        >
          <p className={text}>只算已经审批的，不含税。停上去也会打开。</p>
        </Popover>
        <Popover
          trigger={<Button variant="outline">里面有要填的</Button>}
          title="只看这些"
          open={open}
          onOpenChange={setOpen}
        >
          <Checkbox checked={mine} onCheckedChange={setMine}>
            我负责的
          </Checkbox>
          <Button size="sm" className="self-end" onClick={() => setOpen(false)}>
            确定
          </Button>
        </Popover>
      </Row>
      <Row label="人员名片">
        <Popover trigger={<Button variant="ghost">张三</Button>} openOnHover align="start">
          <PersonInfo
            name="张三"
            department="产品部 · 设计组"
            email="zhangsan@example.com"
            phone="138 0000 0000"
            actions={
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => toast.text("打开和张三的对话")}
                >
                  发消息
                </Button>
                <Button variant="outline" size="sm">
                  查看资料
                </Button>
              </>
            }
          />
        </Popover>
      </Row>
    </>
  );
}
