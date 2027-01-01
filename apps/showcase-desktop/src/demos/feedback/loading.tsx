import { useRef, useState } from "react";
import { Button } from "@ui/desktop/button";
import { Loading } from "@ui/desktop/loading";
import { usePlatform } from "@ui/desktop/platform";
import { WindowFrame } from "@ui/desktop/window-frame";
import { Row } from "../../row";

/** 开着多久以后自己好 */
const LOADING_WAITS = [
  ["0.5 秒就好，看不见", 500],
  ["3 秒", 3000],
  ["一直等，要自己取消", null],
] as const;

function LoadingDemoBlocking() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState("还没开始");
  const timer = useRef<number>(undefined);
  return (
    <>
      {LOADING_WAITS.map(([label, time]) => (
        <Button
          key={label}
          variant="secondary"
          onClick={() => {
            setOpen(true);
            setResult("正在打开");
            if (time === null) return;
            timer.current = window.setTimeout(() => {
              setOpen(false);
              setResult("打开了");
            }, time);
          }}
        >
          {label}
        </Button>
      ))}
      <output className="text-ui-sm text-ui-text-secondary">{result}</output>
      <Loading
        type="blocking"
        open={open}
        label="正在打开文件…"
        onCancel={() => {
          clearTimeout(timer.current);
          setOpen(false);
          setResult("取消了");
        }}
      />
    </>
  );
}

export function LoadingDemo() {
  const [round, setRound] = useState(0);
  return (
    <>
      <Row label="行内">
        <Loading key={round} />
        <Button variant="ghost" onClick={() => setRound(round + 1)}>
          再等一次
        </Button>
      </Row>
      <Row label="整块面板">
        <div className="flex w-80 rounded-ui-xl bg-ui-bg-surface ground-ui-surface shadow-ui-sm">
          <Loading key={round} type="panel" />
        </div>
      </Row>
      <Row label="遮挡操作">
        <LoadingDemoBlocking />
      </Row>
      <Row label="只盖住窗口">
        <div className="h-80 w-120">
          <WindowFrame platform={usePlatform()} active>
            <div className="flex flex-1 flex-wrap content-center items-center justify-center gap-2 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-4 shadow-ui-sm">
              <LoadingDemoBlocking />
            </div>
          </WindowFrame>
        </div>
      </Row>
    </>
  );
}
