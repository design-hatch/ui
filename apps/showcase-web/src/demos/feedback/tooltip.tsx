import { Button } from "@ui/web/button";
import { Tooltip } from "@ui/web/tooltip";
import { Row } from "../../row";

export function TooltipDemo() {
  return (
    <Row label="四个方向">
      <Tooltip label="出现在上边">
        <Button variant="secondary">上</Button>
      </Tooltip>
      <Tooltip label="出现在下边" placement="bottom">
        <Button variant="secondary">下</Button>
      </Tooltip>
      <Tooltip label="出现在左边" placement="left">
        <Button variant="secondary">左</Button>
      </Tooltip>
      <Tooltip
        label="出现在右边，字多的时候最宽 280，超过就换行，不会伸到窗口外面"
        placement="right"
      >
        <Button variant="secondary">右</Button>
      </Tooltip>
    </Row>
  );
}
