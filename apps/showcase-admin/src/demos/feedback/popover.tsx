import { CircleQuestionMark } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CalendarEvent } from "@/components/ui/calendar-event";
import { Checkbox } from "@/components/ui/checkbox";
import { IconButton } from "@/components/ui/icon-button";
import { PersonInfo, Popover } from "@/components/ui/popover";
import { toast } from "@/components/ui/toast";
import { Row } from "../../row";

const text = "text-ui-sm text-ui-text-secondary";

export function PopoverDemo() {
  const [open, setOpen] = useState(false);
  const [mine, setMine] = useState(false);
  const event = useRef<HTMLDivElement>(null);
  const [reading, setReading] = useState(false);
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
      <Row label="贴着别的东西、四周不留白">
        <div ref={event} className="w-38">
          <CalendarEvent title="不是按钮也能贴" time="10:00" onClick={() => setReading(true)} />
        </div>
        <Popover
          anchor={event.current}
          open={reading}
          onOpenChange={setReading}
          align="start"
          title="不是按钮也能贴"
        >
          <p className={text}>没有 trigger，传 anchor，什么时候开由外面决定。</p>
        </Popover>
        <Popover
          trigger={<Button variant="outline">头和底不跟着滚</Button>}
          fit
          bare
          align="start"
          aria-label="最近的更新"
        >
          <div className="flex max-h-60 w-70 flex-col">
            <p className="border-b border-ui-border-default px-4 py-3 text-ui-md font-semibold text-ui-text-primary">
              最近的更新
            </p>
            <ul className="relative min-h-0 flex-1 overflow-y-auto px-4 py-2">
              {Array.from({ length: 8 }, (_, index) => (
                <li key={index} className={`py-1.5 ${text}`}>
                  第 {index + 1} 条
                </li>
              ))}
            </ul>
            <p className={`border-t border-ui-border-default px-4 py-2 ${text}`}>一共 8 条</p>
          </div>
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
