import { useState } from "react";
import { Button } from "@ui/desktop/button";
import { RadioGroup, type RadioOption } from "@ui/desktop/radio";
import { Row } from "../../row";

const RADIO_CARD =
  "flex max-w-180 flex-col gap-4 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-6 shadow-ui-sm";
const RADIO_PAIR = [
  { value: "off", label: "选项文字" },
  { value: "on", label: "选项文字" },
];
const RADIO_CLOSE = [
  { value: "quit", label: "退出应用" },
  { value: "tray", label: "收到托盘里" },
  { value: "ask", label: "每次都问我" },
] as const;
const RADIO_SIZES = [
  { value: "small", label: "小" },
  { value: "medium", label: "中" },
  { value: "large", label: "大" },
] as const;
const RADIO_SYNC: readonly RadioOption[] = [
  { value: "all", label: "全部内容", description: "每个文件都存一份在这台电脑上，离线时也能打开" },
  { value: "need", label: "用到时再下载", description: "节省空间，没有网络时打不开没下载过的" },
  { value: "none", label: "不同步", description: "由管理员关闭", disabled: true },
];

export function RadioDemo() {
  const [closing, setClosing] = useState<(typeof RADIO_CLOSE)[number]["value"] | null>(null);
  const [tried, setTried] = useState(false);
  const [short, setShort] = useState(false);
  const [locked, setLocked] = useState(false);
  const [sent, setSent] = useState("");
  return (
    <>
      <div className={RADIO_CARD}>
        <Row label="默认">
          <RadioGroup label="默认" labelHidden options={RADIO_PAIR} defaultValue="on" horizontal />
        </Row>
        <Row label="禁用">
          <RadioGroup
            label="禁用"
            labelHidden
            options={RADIO_PAIR}
            defaultValue="on"
            horizontal
            disabled
          />
        </Row>
        <Row label="错误">
          <RadioGroup
            label="错误"
            labelHidden
            options={RADIO_PAIR}
            defaultValue="on"
            horizontal
            error="这个选项现在不能用"
          />
        </Row>
      </div>
      <div className={`${RADIO_CARD} sm:flex-row sm:gap-12`}>
        <RadioGroup
          label="点关闭按钮时"
          description="随时可以在偏好设置里改"
          options={RADIO_CLOSE}
          value={closing}
          onValueChange={setClosing}
          error={tried && !closing && "请选一项"}
          required
        />
        <RadioGroup
          label="文字大小"
          options={RADIO_SIZES}
          defaultValue="medium"
          horizontal
          description="选项短的可以横着排"
        />
        <Button variant="secondary" className="self-start" onClick={() => setTried(true)}>
          检查有没有选
        </Button>
      </div>
      <form
        className={RADIO_CARD}
        onSubmit={(event) => {
          event.preventDefault();
          setSent([...new FormData(event.currentTarget)].map((pair) => pair.join("=")).join("，"));
        }}
        onReset={() => setSent("")}
      >
        <fieldset disabled={locked}>
          <RadioGroup
            label="同步哪些内容"
            name="sync"
            options={short ? RADIO_SYNC.slice(1) : RADIO_SYNC}
            defaultValue="all"
          />
        </fieldset>
        <div className="flex flex-wrap gap-2">
          <Button type="submit">提交</Button>
          <Button type="reset" variant="secondary">
            重置
          </Button>
          <Button variant="ghost" onClick={() => setShort(!short)}>
            {short ? "放回第一项" : "去掉第一项"}
          </Button>
          <Button variant="ghost" onClick={() => setLocked(!locked)}>
            {locked ? "解除禁用" : "禁用整张表单"}
          </Button>
        </div>
        <output className="text-ui-xs text-ui-text-secondary">{sent}</output>
      </form>
    </>
  );
}
