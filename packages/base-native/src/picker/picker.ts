import { useState } from "react";
import { type PickerColumn, pickerMachine, type PickerSource } from "./internal/picker-columns";

export type { PickerNode, PickerOption, PickerSource, PickerTime } from "./internal/picker-columns";

export type PickerOptions = {
  /** 弹层开着没有。每次打开都从 source 的 value 重新开始 */
  visible: boolean;
  /** 选什么。开着的时候不能换 type，换的话给组件换一个 key */
  source: PickerSource;
  /** 日期那一列，今天写成什么 */
  today: string;
};

export type PickerWheel = Omit<PickerColumn<unknown>, "pick"> & {
  /** 接到 useWheel 的 onChange 上 */
  onChange: (index: number) => void;
};

export type PickerState = {
  /** 从左到右的几列 */
  columns: readonly PickerWheel[];
  /** 点确定时调用，交出选好的值。关弹层由组件库做 */
  confirm: () => void;
};

/** 选择器滚到哪里先记着，点确定才交出去。规格见 docs/mobile/behavior.md */
export function usePicker({ visible, source, today }: PickerOptions): PickerState {
  const machine = pickerMachine(source, today);
  const [draft, setDraft] = useState(machine.start);
  const [opened, setOpened] = useState(visible);
  if (opened !== visible) {
    setOpened(visible);
    if (visible) setDraft(machine.start());
  }
  return {
    columns: machine.columns(draft).map(({ id, kind, label, items, index, pick }) => ({
      id,
      kind,
      label,
      items,
      index,
      onChange: (next: number) => setDraft(pick(next)),
    })),
    confirm: () => machine.confirm(draft),
  };
}
