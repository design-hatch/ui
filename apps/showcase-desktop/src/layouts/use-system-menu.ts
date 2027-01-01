import { useMemo } from "react";
import { useDialogOpen } from "@ui/desktop/platform";
import { COMMAND_IDS, type CommandId, type CommandStates, useCommandList } from "./commands";

/**
 * 给窗口外面的菜单栏用，例如 macOS 屏幕顶上的，用法和 useCommandList 一样。
 * 对话框开着时只剩作用在输入框上的几条：它点得到，但别的都会改到对话框底下的内容
 */
export function useSystemMenu(): { states: CommandStates; run: (id: CommandId) => void } {
  const { states, run } = useCommandList();
  const covered = useDialogOpen();
  const allowed = useMemo(() => {
    if (!covered) return states;
    const kept = COMMAND_IDS.flatMap((id) => (states[id]?.inField ? [[id, states[id]]] : []));
    return Object.fromEntries(kept) as CommandStates;
  }, [states, covered]);
  return { states: allowed, run: (id) => allowed[id] && run(id) };
}
