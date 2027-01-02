import { Kbd } from "@ui/desktop/kbd";
import { PlatformProvider } from "@ui/desktop/platform";
import { Row } from "../../row";

const KBD_KEYS = [
  "enter",
  "backspace",
  "delete",
  "tab",
  "space",
  "esc",
  "up",
  "pageup",
  "home",
  "f2",
];

export function KbdDemo() {
  return (
    <div className="flex flex-col gap-4 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-6 shadow-ui-sm">
      <Row label="键帽">
        <PlatformProvider platform="mac">
          <Kbd shortcut="mod+shift+k" />
        </PlatformProvider>
        <PlatformProvider platform="windows">
          <Kbd shortcut="mod+shift+k" />
        </PlatformProvider>
      </Row>
      <Row label="纯文字">
        <PlatformProvider platform="mac">
          <Kbd shortcut="mod+shift+k" type="plain" />
        </PlatformProvider>
        <PlatformProvider platform="windows">
          <Kbd shortcut="mod+shift+k" type="plain" />
        </PlatformProvider>
      </Row>
      <Row label="放在哪里">
        <span className="rounded-ui-md bg-ui-bg-inverse p-2">
          <Kbd shortcut="mod+b" tone="inverse" />
        </span>
        <span className="ground-ui-sunken rounded-ui-md bg-ui-bg-sunken p-2">
          <Kbd shortcut="mod+b" />
        </span>
        <span className="ground-ui-page rounded-ui-md bg-ui-bg-page p-2">
          <Kbd shortcut="mod+b" />
        </span>
      </Row>
      <Row label="两边不一样">
        <span className="text-ui-sm text-ui-text-secondary">重命名</span>
        <Kbd shortcut={{ mac: "enter", windows: "f2" }} />
        <span className="text-ui-sm text-ui-text-secondary">删除</span>
        <Kbd shortcut={{ mac: "mod+backspace", windows: "delete" }} />
      </Row>
      <Row label="别的键">
        {KBD_KEYS.map((key) => (
          <Kbd key={key} shortcut={key} />
        ))}
        <Kbd shortcut="mod++" />
        <Kbd shortcut="mod+-" />
      </Row>
    </div>
  );
}
