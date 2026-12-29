import { ArrowDownToLine, ArrowUpToLine, Eye, EyeOff, Lock, LockOpen } from "lucide-react";
import { MenuItem } from "@/components/ui/dropdown-menu";
import { CommandItems, type PaletteEntry } from "./commands";
import type { Canvas } from "./use-canvas";

/** short 是在右键菜单里的叫法：对着图层说的，不用再写“图层” */
type LayerEntry = PaletteEntry & { short?: string };

/** 对选中的几个做的，命令表里没有的几样。右键菜单和命令面板用同一份 */
export function layerEntries({
  chosen,
  selected,
  change,
  arrange,
}: Canvas): readonly (readonly LayerEntry[])[] {
  const disabled = chosen.length === 0;
  const hidden = !disabled && chosen.every(({ layer }) => layer.hidden);
  const locked = !disabled && chosen.every(({ layer }) => layer.locked);
  return [
    [
      {
        key: "front",
        label: "置于顶层",
        icon: ArrowUpToLine,
        keywords: "zhiyudingceng zydc",
        disabled,
        onSelect: () => arrange("front"),
      },
      {
        key: "back",
        label: "置于底层",
        icon: ArrowDownToLine,
        keywords: "zhiyudiceng zydc",
        disabled,
        onSelect: () => arrange("back"),
      },
    ],
    [
      {
        key: "hide",
        label: hidden ? "显示图层" : "隐藏图层",
        short: hidden ? "显示" : "隐藏",
        icon: hidden ? Eye : EyeOff,
        keywords: hidden ? "xianshituceng xstc" : "yincangtuceng yctc",
        disabled,
        onSelect: () => change(selected, (layer) => ({ ...layer, hidden: !hidden })),
      },
      {
        key: "lock",
        label: locked ? "解锁图层" : "锁定图层",
        short: locked ? "解锁" : "锁定",
        icon: locked ? LockOpen : Lock,
        keywords: locked ? "jiesuotuceng jstc" : "suodingtuceng sdtc",
        disabled,
        onSelect: () => change(selected, (layer) => ({ ...layer, locked: !locked })),
      },
    ],
  ];
}

/** 画布和图层列表的右键菜单，对选中的几个做 */
export function CanvasMenu({ canvas }: { canvas: Canvas }) {
  const [order = [], state = []] = layerEntries(canvas).map((entries) =>
    entries.map(({ key, label, short = label, icon, disabled, onSelect }) => (
      <MenuItem key={key} icon={icon} disabled={disabled} onSelect={onSelect}>
        {short}
      </MenuItem>
    )),
  );
  return (
    <CommandItems
      icons
      groups={[["cut", "copy", "paste", "duplicate"], order, state, ["delete"]]}
    />
  );
}
