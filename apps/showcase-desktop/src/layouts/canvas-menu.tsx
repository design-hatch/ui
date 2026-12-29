import { ArrowDownToLine, ArrowUpToLine, Eye, EyeOff, Lock, LockOpen } from "lucide-react";
import { MenuItem } from "@/components/ui/dropdown-menu";
import { CommandItems } from "./commands";
import type { Canvas } from "./use-canvas";

/** 画布和图层列表的右键菜单，对选中的几个做 */
export function CanvasMenu({ canvas }: { canvas: Canvas }) {
  const { chosen, selected, change } = canvas;
  const none = chosen.length === 0;
  const hidden = !none && chosen.every(({ layer }) => layer.hidden);
  const locked = !none && chosen.every(({ layer }) => layer.locked);
  return (
    <CommandItems
      icons
      groups={[
        ["cut", "copy", "paste", "duplicate"],
        [
          <MenuItem
            key="front"
            icon={ArrowUpToLine}
            disabled={none}
            onSelect={() => canvas.arrange("front")}
          >
            置于顶层
          </MenuItem>,
          <MenuItem
            key="back"
            icon={ArrowDownToLine}
            disabled={none}
            onSelect={() => canvas.arrange("back")}
          >
            置于底层
          </MenuItem>,
        ],
        [
          <MenuItem
            key="hide"
            icon={hidden ? Eye : EyeOff}
            disabled={none}
            onSelect={() => change(selected, (layer) => ({ ...layer, hidden: !hidden }))}
          >
            {hidden ? "显示" : "隐藏"}
          </MenuItem>,
          <MenuItem
            key="lock"
            icon={locked ? LockOpen : Lock}
            disabled={none}
            onSelect={() => change(selected, (layer) => ({ ...layer, locked: !locked }))}
          >
            {locked ? "解锁" : "锁定"}
          </MenuItem>,
        ],
        ["delete"],
      ]}
    />
  );
}
