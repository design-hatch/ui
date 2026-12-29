import { PanelLeft, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Tooltip, TooltipProvider } from "@/components/ui/tooltip";
import { Row } from "../../row";

const TOOLTIP_PLACES = [
  ["top", "上"],
  ["bottom", "下"],
  ["left", "左"],
  ["right", "右"],
] as const;

export function TooltipDemo() {
  return (
    <>
      <Row label="四个方向">
        {TOOLTIP_PLACES.map(([placement, label]) => (
          <Tooltip key={placement} label="显示侧边栏" placement={placement}>
            <Button variant="secondary">{label}</Button>
          </Tooltip>
        ))}
      </Row>
      <Row label="带快捷键">
        {TOOLTIP_PLACES.map(([placement, label]) => (
          <Tooltip key={placement} label="显示侧边栏" shortcut="mod+b" placement={placement}>
            <Button variant="secondary">{label}</Button>
          </Tooltip>
        ))}
      </Row>
      <Row label="内容很长">
        <Tooltip label="2026 年第四季度产品规划和各小组排期汇总（第三次修改，待确认）.docx" wrap>
          <Button variant="secondary">2026 年第四季度…</Button>
        </Tooltip>
      </Row>
      <Row label="挨着的几个">
        <TooltipProvider>
          <IconButton icon={PanelLeft} label="显示侧边栏" shortcut="mod+b" />
          <IconButton icon={Settings} label="偏好设置" shortcut="mod+," />
        </TooltipProvider>
      </Row>
    </>
  );
}
