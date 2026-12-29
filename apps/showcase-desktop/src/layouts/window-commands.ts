import { type KeyCommand, useShortcuts } from "@/components/ui/use-shortcut";
import { COMMAND_IDS, commandOf, useCommandList, useShortcutOf } from "./commands";
import { useEditCommands } from "./edit-commands";

/**
 * 每个窗口框里面放一个：接住命令表里的快捷键，“编辑”菜单作用到光标所在的输入框上。
 * 放在框里面才知道是哪个窗口，一页有几个窗口时按键归焦点所在的那一个
 */
export function WindowCommands() {
  const { states, run } = useCommandList();
  const shortcutOf = useShortcutOf();
  const keys = COMMAND_IDS.flatMap((id): KeyCommand[] => {
    const { keys: owner } = commandOf(id);
    const shortcut = shortcutOf(id);
    const off = !states[id] || !!states[id]?.disabled;
    if (!shortcut || owner === "system" || (owner && off)) return [];
    return [{ shortcut, run: () => run(id), blocked: off, idle: owner === "list" }];
  });
  useShortcuts(keys, { last: true });
  useEditCommands();
  return null;
}
