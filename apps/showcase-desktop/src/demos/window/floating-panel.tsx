import { Pin, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@ui/desktop/button";
import {
  FloatingPanel,
  type FloatingPanelProps,
  FloatingPanelToggle,
} from "@ui/desktop/floating-panel";
import { IconButton } from "@ui/desktop/icon-button";
import { Row } from "../../row";

const LINES = ["第一行内容", "第二行内容", "第三行内容"];

/** 有标题行的，能收成一行 */
const Foldable = ({ onClose, ...rest }: FloatingPanelProps & { onClose?: () => void }) => (
  <FloatingPanel
    aria-label="进度"
    {...rest}
    header={
      <>
        <span className="min-w-0 flex-1 truncate text-ui-sm font-ui-semibold">正在处理 3 项</span>
        <FloatingPanelToggle />
        <IconButton icon={X} label="关闭" size="sm" onClick={onClose} />
      </>
    }
  >
    <ul className="border-t border-ui-border-default p-3 text-ui-sm">
      {LINES.map((line) => (
        <li key={line} className="flex min-h-8 items-center">
          {line}
        </li>
      ))}
    </ul>
  </FloatingPanel>
);

/** 出现、离开和收起都走一遍。从按钮打开，关掉以后焦点回到那个按钮 */
function PanelTry() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative h-52 w-full rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-4 shadow-ui-sm">
      <Button variant="secondary" onClick={() => setOpen(!open)}>
        {open ? "关掉" : "打开"}
      </Button>
      <Foldable
        open={open}
        onClose={() => setOpen(false)}
        className="absolute right-4 bottom-4 w-70"
      />
    </div>
  );
}

export function FloatingPanelDemo() {
  return (
    <>
      <Row label="能收起">
        <div className="flex flex-wrap items-start gap-6">
          <Foldable className="w-70" />
          <Foldable className="w-70" defaultCollapsed />
        </div>
      </Row>
      <Row label="自己排">
        <FloatingPanel
          aria-label="便条"
          className="flex items-center gap-2 rounded-ui-xl py-3 pr-2 pl-4 text-ui-sm"
        >
          没有标题行，里面放什么都行
          <IconButton icon={Pin} label="置顶" />
        </FloatingPanel>
      </Row>
      <Row label="走一遍">
        <PanelTry />
      </Row>
    </>
  );
}
