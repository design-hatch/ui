import { useState } from "react";
import { ColorPanel } from "@ui/desktop/color-panel";
import { Row } from "../../row";
import { LIGHT_SWATCHES, SWATCHES } from "../../samples/canvas-colors";

const COLOR_PANEL_CARD =
  "rounded-ui-lg bg-ui-bg-raised ground-ui-raised shadow-[var(--shadow-ui-lg),0_3px_10px_var(--ui-shadow-lg-color)] forced-colors:outline";

export function ColorPanelDemo() {
  const [color, setColor] = useState<string | null>("#257DE0");
  const [opacity, setOpacity] = useState(100);
  const [plain, setPlain] = useState("#FDE68A");
  const [none, setNone] = useState<string | null>(null);
  const [saved, setSaved] = useState("还没改");
  return (
    <>
      <Row label="整块">
        <div className={COLOR_PANEL_CARD}>
          <ColorPanel
            aria-label="填充"
            swatches={SWATCHES}
            value={color}
            onValueChange={setColor}
            onValueCommitted={(next) => setSaved(`颜色 ${next}`)}
            opacity={opacity}
            onOpacityChange={setOpacity}
            onOpacityCommitted={(next) => setSaved(`不透明度 ${next}%`)}
          />
        </div>
        <span className="text-ui-xs text-ui-text-secondary">
          现在 {color} {opacity}%，松开后保存：{saved}
        </span>
      </Row>
      <Row label="只有色块">
        <div className={COLOR_PANEL_CARD}>
          <ColorPanel
            type="swatches"
            aria-label="标签颜色"
            swatches={SWATCHES}
            value={color}
            onValueChange={setColor}
          />
        </div>
      </Row>
      <Row label="没有不透明度">
        <div className={COLOR_PANEL_CARD}>
          <ColorPanel
            aria-label="背景"
            swatches={LIGHT_SWATCHES}
            value={plain}
            onValueChange={setPlain}
          />
        </div>
      </Row>
      <Row label="还没有颜色">
        <div className={COLOR_PANEL_CARD}>
          <ColorPanel
            aria-label="描边"
            swatches={SWATCHES}
            value={none}
            onValueChange={setNone}
            opacity={100}
          />
        </div>
        <span className="text-ui-xs text-ui-text-secondary">现在 {none ?? "未设置"}</span>
      </Row>
      <Row label="整组禁用">
        <fieldset disabled className={COLOR_PANEL_CARD}>
          <ColorPanel
            aria-label="填充"
            swatches={SWATCHES}
            value={color}
            onValueChange={setColor}
            opacity={opacity}
            onOpacityChange={setOpacity}
          />
        </fieldset>
      </Row>
    </>
  );
}
