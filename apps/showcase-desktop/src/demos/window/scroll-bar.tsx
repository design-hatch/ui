import { useState } from "react";
import { Button } from "@ui/desktop/button";
import { ScrollArea } from "@ui/desktop/scroll-bar";
import { Row } from "../../row";

const scrollBarRows = (count: number) => Array.from({ length: count }, (_, index) => index + 1);
const scrollBarCard = "rounded-ui-xl bg-ui-bg-surface ground-ui-surface shadow-ui-sm";

export function ScrollBarDemo() {
  const [count, setCount] = useState(3);
  return (
    <>
      <Row label="竖着滚">
        <ScrollArea label="会议记录" className={`h-48 w-70 ${scrollBarCard}`}>
          <div className="flex flex-col gap-2 p-4 text-ui-sm">
            {scrollBarRows(30).map((row) => (
              <p key={row} className="truncate">
                第 {row} 条，名称很长的截断，不会把里面撑宽，也不会多出横着的滚动条
              </p>
            ))}
          </div>
        </ScrollArea>
      </Row>
      <Row label="横着滚">
        <ScrollArea label="照片" direction="horizontal" className={`w-100 ${scrollBarCard}`}>
          <div className="flex w-max gap-3 p-4">
            {scrollBarRows(12).map((row) => (
              <div
                key={row}
                className="flex size-20 items-center justify-center rounded-ui-md bg-ui-bg-sunken text-ui-sm"
              >
                {row}
              </div>
            ))}
          </div>
        </ScrollArea>
      </Row>
      <Row label="两边都滚">
        <ScrollArea label="一周日程" direction="both" className={`h-48 w-100 ${scrollBarCard}`}>
          <div className="grid w-max grid-cols-[repeat(7,7rem)] gap-px p-4 text-ui-sm">
            {scrollBarRows(84).map((row) => (
              <span key={row} className="py-1">
                {row}
              </span>
            ))}
          </div>
        </ScrollArea>
      </Row>
      <Row label="放得下">
        <ScrollArea label="待办" className={`max-h-40 w-70 ${scrollBarCard}`}>
          <div className="flex flex-col gap-2 p-4 text-ui-sm">
            {scrollBarRows(count).map((row) => (
              <p key={row}>第 {row} 条</p>
            ))}
          </div>
        </ScrollArea>
        <Button variant="secondary" onClick={() => setCount(count < 9 ? count + 3 : 3)}>
          {count < 9 ? "再加 3 条" : "只留 3 条"}
        </Button>
      </Row>
    </>
  );
}
