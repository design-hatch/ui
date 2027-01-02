import { useState } from "react";
import { ColorPanel } from "@ui/admin/color-panel";
import { Row } from "../../row";
import { PRESETS } from "../../samples/colors";

export function ColorPanelDemo() {
  const [color, setColor] = useState("#257DE0");
  const [saved, setSaved] = useState(color);
  return (
    <>
      <Row label="带预设色">
        <div className="rounded-ui-lg bg-ui-bg-surface ground-ui-surface shadow-ui-md">
          <ColorPanel
            aria-label="标签颜色"
            presets={PRESETS}
            value={color}
            onValueChange={setColor}
            onValueCommitted={setSaved}
          />
        </div>
        <span className="font-ui-number text-ui-sm text-ui-text-secondary">
          现在 {color}，松开时保存的 {saved}
        </span>
      </Row>
      <Row label="不带预设色">
        <div className="rounded-ui-lg bg-ui-bg-surface ground-ui-surface shadow-ui-md">
          <ColorPanel aria-label="主题色" value={color} onValueChange={setColor} />
        </div>
      </Row>
    </>
  );
}
