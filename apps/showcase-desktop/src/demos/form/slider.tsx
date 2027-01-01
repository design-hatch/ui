import { useState } from "react";
import { Button } from "@ui/desktop/button";
import { Slider, type SliderRange } from "@ui/desktop/slider";
import { Row } from "../../row";

const sliderPercent = (value: number) => `${value}%`;
const sliderClock = (value: number) =>
  `${Math.floor(value / 60)}:${String(value % 60).padStart(2, "0")}`;

export function SliderDemo() {
  const [volume, setVolume] = useState(40);
  const [hours, setHours] = useState<SliderRange>([9, 18]);
  const [saved, setSaved] = useState("还没动过");
  const [length, setLength] = useState(0);
  const [sent, setSent] = useState("");
  return (
    <div className="flex max-w-180 flex-col gap-6 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-6 shadow-ui-sm">
      <Row label="单值">
        <Slider label="音量" defaultValue={40} className="w-60" />
        <Slider label="音量" defaultValue={40} disabled className="w-60" />
      </Row>
      <Row label="范围">
        <Slider label="时间范围" defaultValue={[20, 60]} className="w-60" />
        <Slider label="时间范围" defaultValue={[20, 60]} disabled className="w-60" />
      </Row>
      <Row label="两头">
        <Slider label="最小" defaultValue={0} className="w-60" />
        <Slider label="最大" defaultValue={100} className="w-60" />
        <Slider label="两个叠在一起" defaultValue={[50, 50]} className="w-60" />
      </Row>
      <Row label="说明和错误">
        <Slider
          label="图片质量"
          description="越高越清楚，文件也越大"
          formatValue={sliderPercent}
          defaultValue={80}
          step={5}
          className="w-60"
        />
        <Slider
          label="图片质量"
          error="这个质量下文件会超过 20 MB，请调低一些"
          formatValue={sliderPercent}
          defaultValue={100}
          className="w-60"
        />
      </Row>
      <Row label="没有标题">
        <Slider label="缩放" labelHidden valueHidden defaultValue={30} className="w-60" />
        <Slider label="缩放" labelHidden defaultValue={30} className="w-60" />
      </Row>
      <Row label="整组禁用">
        <fieldset disabled className="flex gap-3">
          <Slider label="音量" defaultValue={40} className="w-60" />
          <Slider label="时间范围" defaultValue={[20, 60]} className="w-60" />
        </fieldset>
      </Row>
      <Row label="走一遍">
        <Slider
          label="音量"
          value={volume}
          onValueChange={setVolume}
          onValueCommitted={(value) => setSaved(`音量 ${value}`)}
          className="w-60"
        />
        <Slider
          label="提醒时段"
          min={0}
          max={24}
          formatValue={(value) => `${value}:00`}
          value={hours}
          onValueChange={setHours}
          onValueCommitted={(value) => setSaved(`提醒时段 ${value.join("–")}`)}
          className="w-60"
        />
        <span className="text-ui-sm text-ui-text-secondary">松手才保存：{saved}</span>
      </Row>
      <Row label="还没有长度">
        <Slider
          label="播放进度"
          max={length}
          formatValue={sliderClock}
          defaultValue={0}
          className="w-60"
        />
        <Button variant="secondary" onClick={() => setLength(length ? 0 : 215)}>
          {length ? "清掉" : "读出长度"}
        </Button>
      </Row>
      <Row label="交表单">
        <form
          className="flex items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            setSent([...data.entries()].map(([name, value]) => `${name}=${value}`).join("，"));
          }}
        >
          <Slider label="价格" name="price" defaultValue={[20, 60]} className="w-60" />
          <Button type="submit">提交</Button>
          <Button type="reset" variant="secondary">
            重置
          </Button>
        </form>
        <span className="text-ui-sm text-ui-text-secondary">{sent}</span>
      </Row>
    </div>
  );
}
