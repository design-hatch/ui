import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { Row } from "../../row";

export function TooltipDemo() {
  return (
    <Row label="四个方向">
      <Tooltip label="出现在上边">
        <Button variant="elevated">上</Button>
      </Tooltip>
      <Tooltip label="出现在下边" placement="bottom">
        <Button variant="elevated">下</Button>
      </Tooltip>
      <Tooltip label="出现在左边" placement="left">
        <Button variant="elevated">左</Button>
      </Tooltip>
      <Tooltip
        label="出现在右边，字多的时候最宽 280，超过就换行，不会伸到窗口外面"
        placement="right"
      >
        <Button variant="elevated">右</Button>
      </Tooltip>
    </Row>
  );
}
