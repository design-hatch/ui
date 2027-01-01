import { useEffect, useState } from "react";
import { Button } from "@ui/desktop/button";
import { ProgressBar } from "@ui/desktop/progress-bar";
import { Row } from "../../row";

/** 每 0.2 秒走一点，走完就停 */
function ProgressBarDemoLive() {
  const [value, setValue] = useState(0);
  const [state, setState] = useState<"running" | "paused" | "error">("paused");
  const done = value >= 100;
  useEffect(() => {
    if (state !== "running" || done) return;
    const timer = setTimeout(() => setValue(value + 4), 200);
    return () => clearTimeout(timer);
  }, [value, state, done]);
  const label = { running: "正在导出", paused: "已暂停", error: "导出失败" }[state];
  return (
    <div className="flex w-90 flex-col gap-3">
      <ProgressBar
        label={done ? "导出完成" : label}
        value={value}
        state={done ? "success" : state}
        detail={
          state === "running" &&
          !done &&
          `${Math.round(value * 0.77)} / 77 MB，剩余 ${Math.ceil((100 - value) / 20)} 秒`
        }
      />
      <div className="flex gap-2">
        <Button
          variant="secondary"
          disabled={done}
          onClick={() => setState(state === "running" ? "paused" : "running")}
        >
          {state === "running" ? "暂停" : "继续"}
        </Button>
        <Button variant="ghost" disabled={done} onClick={() => setState("error")}>
          让它失败
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            setValue(0);
            setState("running");
          }}
        >
          从头来
        </Button>
      </div>
    </div>
  );
}

export function ProgressBarDemo() {
  return (
    <>
      <div className="grid grid-cols-2 gap-x-8 gap-y-6">
        <ProgressBar label="正在导出" value={60} />
        <ProgressBar label="正在准备" value={null} />
        <ProgressBar label="已暂停" value={60} state="paused" />
        <ProgressBar label="导出完成" value={100} state="success" />
        <ProgressBar label="导出失败" value={60} state="error" />
        <ProgressBar label="正在下载" value={60} detail="46 / 77 MB，剩余 12 秒" />
      </div>
      <Row label="只剩一条线">
        <span className="flex w-70 flex-col gap-1 text-ui-sm">
          演示视频.mp4
          <ProgressBar labelHidden label="演示视频.mp4 上传进度" value={60} />
        </span>
        <span className="flex w-70 flex-col gap-1 text-ui-sm">
          封面图.png
          <ProgressBar labelHidden label="封面图.png 上传进度" value={null} />
        </span>
      </Row>
      <Row label="很长的名称">
        <ProgressBar
          className="max-w-60"
          label="“第三季度项目计划和预算的说明（给李四看的那一版）.docx”没有导出，磁盘空间不够了"
          value={60}
          state="error"
        />
      </Row>
      <Row label="会动的">
        <ProgressBarDemoLive />
      </Row>
    </>
  );
}
