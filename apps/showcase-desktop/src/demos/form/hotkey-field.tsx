import { useState } from "react";
import { Button } from "@ui/desktop/button";
import { HotkeyField, type HotkeyFieldProps } from "@ui/desktop/hotkey-field";
import { useShortcut } from "@ui/desktop/use-shortcut";
import { Row } from "../../row";

const HOTKEY_NOTE = "在任何窗口都能使用";

/** 自己记着录到的值 */
function HotkeyOwn({ value: first, ...rest }: Omit<HotkeyFieldProps, "onValueChange">) {
  const [value, setValue] = useState(first);
  return <HotkeyField className="w-60" {...rest} value={value} onValueChange={setValue} />;
}

type HotkeyCommand = { label: string; shortcut: string | undefined };
const HOTKEY_COMMANDS: HotkeyCommand[] = [
  { label: "快速输入", shortcut: "mod+shift+k" },
  { label: "命令面板", shortcut: "mod+shift+p" },
  { label: "显示侧边栏", shortcut: "mod+b" },
];

/** 三条命令互相查冲突，录好的马上能用 */
function HotkeyTable() {
  const [commands, setCommands] = useState(HOTKEY_COMMANDS);
  const [recording, setRecording] = useState(false);
  const [ran, setRan] = useState(0);
  useShortcut(commands[0]?.shortcut, () => setRan((last) => last + 1));
  return (
    <div className="flex w-full flex-col items-start gap-3">
      {commands.map(({ label, shortcut }) => (
        <HotkeyField
          key={label}
          label={label}
          className="w-60"
          value={shortcut}
          onValueChange={(next) =>
            setCommands((last) =>
              last.map((one) => (one.label === label ? { label, shortcut: next } : one)),
            )
          }
          taken={commands.filter((one) => one.label !== label)}
          onRecordingChange={setRecording}
        />
      ))}
      <Button variant="secondary" onClick={() => setCommands(HOTKEY_COMMANDS)}>
        全部恢复默认
      </Button>
      <span className="text-ui-sm text-ui-text-secondary">
        “快速输入”执行了 {ran} 次，{recording ? "正在录" : "没在录"}
      </span>
    </div>
  );
}

export function HotkeyFieldDemo() {
  return (
    <>
      <div className="flex flex-col gap-4 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-6 shadow-ui-sm">
        <Row label="状态">
          <HotkeyOwn label="打开搜索" description={HOTKEY_NOTE} value={undefined} />
          <HotkeyOwn label="打开搜索" description={HOTKEY_NOTE} value="mod+shift+k" />
          <HotkeyOwn label="打开搜索" value="mod+shift+k" error="已被“快速输入”使用" />
          <HotkeyOwn label="打开搜索" description={HOTKEY_NOTE} value="mod+shift+k" disabled />
          <fieldset disabled className="flex">
            <HotkeyOwn label="整组禁用" description={HOTKEY_NOTE} value="mod+shift+k" />
          </fieldset>
        </Row>
        <Row label="单个字母">
          <HotkeyOwn label="矩形工具" value="r" allowPlain />
          <HotkeyOwn
            label="很窄，没有标题"
            labelHidden
            value="mod+alt+shift+pagedown"
            className="w-50"
          />
        </Row>
      </div>
      <Row label="走一遍">
        <HotkeyTable />
      </Row>
    </>
  );
}
