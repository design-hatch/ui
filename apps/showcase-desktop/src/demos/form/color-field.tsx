import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ColorField } from "@/components/ui/color-field";
import { SWATCHES } from "../../samples/canvas-colors";

const COLOR_FIELD_CARD = "rounded-ui-xl bg-ui-bg-surface p-6 shadow-ui-sm";

export function ColorFieldDemo() {
  const [fill, setFill] = useState<string | null>("#257DE0");
  const [opacity, setOpacity] = useState(100);
  const [mixed, setMixed] = useState<string | null>(null);
  const [saved, setSaved] = useState("还没改");
  const [sent, setSent] = useState("");
  return (
    <>
      <div
        className={`${COLOR_FIELD_CARD} grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] items-start gap-x-6 gap-y-5`}
      >
        <ColorField
          label="填充"
          swatches={SWATCHES}
          value={fill}
          onValueChange={setFill}
          onValueCommitted={(next) => setSaved(next)}
          opacity={opacity}
          onOpacityChange={setOpacity}
          onOpacityCommitted={(next) => setSaved(`${next}%`)}
          description={`松开后保存：${saved}`}
        />
        <ColorField
          label="填充"
          swatches={SWATCHES}
          defaultValue="#257DE0"
          opacity={100}
          error="色值要写 6 位"
        />
        <ColorField label="填充" swatches={SWATCHES} opacity={100} />
        <ColorField
          label="填充"
          swatches={SWATCHES}
          value={mixed}
          onValueChange={setMixed}
          opacity={100}
          placeholder="多个值"
          description="选中的几个不一样，改了就全部改掉"
        />
        <ColorField
          label="填充"
          swatches={SWATCHES}
          defaultValue="#257DE0"
          opacity={100}
          disabled
        />
        <fieldset disabled>
          <ColorField label="填充" swatches={SWATCHES} defaultValue="#257DE0" opacity={100} />
        </fieldset>
        <ColorField label="没有不透明度" swatches={SWATCHES} defaultValue="#FFFFFF" />
        <ColorField
          label="只能挑常用颜色"
          type="swatches"
          swatches={SWATCHES}
          defaultValue="#6A4CE2"
          required
        />
      </div>
      <div className="max-w-60">
        <ColorField on="page" label="放在窗口底色上" swatches={SWATCHES} defaultValue="#00B894" />
      </div>
      <form
        className={`${COLOR_FIELD_CARD} flex max-w-90 flex-col gap-5`}
        onSubmit={(event) => {
          event.preventDefault();
          setSent([...new FormData(event.currentTarget)].map((pair) => pair.join("=")).join("，"));
        }}
        onReset={() => setSent("")}
      >
        <ColorField
          label="不受控，重置后回到默认"
          name="color"
          swatches={SWATCHES}
          defaultValue="#EC4647"
        />
        <div className="flex gap-2">
          <Button type="submit">提交</Button>
          <Button type="reset" variant="secondary">
            重置
          </Button>
        </div>
        <output className="text-ui-xs text-ui-text-secondary">{sent}</output>
      </form>
    </>
  );
}
