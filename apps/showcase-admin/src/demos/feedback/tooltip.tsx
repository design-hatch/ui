import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { Row } from "../../row";

const PLACEMENTS = [
  ["top", "上"],
  ["bottom", "下"],
  ["left", "左"],
  ["right", "右"],
] as const;

export function TooltipDemo() {
  return (
    <>
      <Row label="四边">
        {PLACEMENTS.map(([placement, label]) => (
          <Tooltip key={placement} label="补充说明" placement={placement}>
            <Button variant="outline">{label}</Button>
          </Tooltip>
        ))}
      </Row>
      <Row label="带快捷键">
        <Tooltip label="收起侧栏" shortcut="mod+b">
          <Button variant="outline">停上来看</Button>
        </Tooltip>
      </Row>
    </>
  );
}
