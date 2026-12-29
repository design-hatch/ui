import { useCallback, useMemo, useSyncExternalStore } from "react";
import { usePopupContainer } from "@/components/ui/platform";
import { COMMAND_IDS, type CommandId, type CommandStates, useCommandList } from "./commands";

/** 这个窗口里有没有开着对话框、命令面板。它们都直接挂在窗口框下面，所以只看这一层 */
function useDialogOpen(): boolean {
  const container = usePopupContainer();
  const watch = useCallback(
    (listener: () => void) => {
      const observer = new MutationObserver(listener);
      if (container?.current) observer.observe(container.current, { childList: true });
      return () => observer.disconnect();
    },
    [container],
  );
  return useSyncExternalStore(
    watch,
    () => !!container?.current?.querySelector("[data-modal][data-open]"),
    () => false,
  );
}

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
