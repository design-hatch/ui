import { CircleQuestionMark } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@ui/admin/button";
import { EventBlock } from "@ui/admin/event-block";
import { Checkbox } from "@ui/admin/checkbox";
import { IconButton } from "@ui/admin/icon-button";
import { Popover, PopoverTitle } from "@ui/admin/popover";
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
      <Row label="贴着别的东西、头和底固定">
        <div ref={event} className="w-38">
          <EventBlock title="不是按钮也能贴" description="10:00" onClick={() => setReading(true)} />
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
          align="start"
          header={<PopoverTitle>最近的更新</PopoverTitle>}
          footer={<p className={text}>一共 8 条</p>}
          classNames={{
            panel: "max-h-60",
            header: "border-b border-ui-border-default",
            content: "gap-0 px-4 py-2",
            footer: "py-2",
          }}
        >
          <ul>
            {Array.from({ length: 8 }, (_, index) => (
              <li key={index} className={`py-1.5 ${text}`}>
                第 {index + 1} 条
              </li>
            ))}
          </ul>
        </Popover>
      </Row>
    </>
  );
}
