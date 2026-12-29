import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Row } from "../../row";

const PROGRESS_RING_LABELS = {
  running: "正在上传",
  success: "上传完成",
  error: "上传失败",
};

/** 前两次走到 60 就失败，第三次传完 */
function ProgressRingDemoLive() {
  const [value, setValue] = useState(0);
  const [tries, setTries] = useState(0);
  const failed = tries < 3 && value >= 60;
  const state = failed ? "error" : value >= 100 ? "success" : "running";
  useEffect(() => {
    if (tries === 0 || state !== "running") return;
    const timer = setTimeout(() => setValue(value + 10), 150);
    return () => clearTimeout(timer);
  }, [value, state, tries]);
  const again = () => {
    setValue(0);
    setTries(tries + 1);
  };
  return (
    <>
      <ProgressRing
        label={PROGRESS_RING_LABELS[state]}
        value={value}
        state={state}
        onRetry={again}
      />
      <span className="w-20 text-ui-sm text-ui-text-primary">{PROGRESS_RING_LABELS[state]}</span>
      <Button
        variant="secondary"
        onClick={() => {
          setValue(0);
          setTries(1);
        }}
      >
        开始上传
      </Button>
    </>
  );
}

export function ProgressRingDemo() {
  return (
    <>
      <Row label="进行中">
        {[0, 5, 60, 100].map((value) => (
          <ProgressRing key={value} label="正在上传" value={value} />
        ))}
      </Row>
      <Row label="已暂停">
        <ProgressRing label="已暂停" value={60} state="paused" />
      </Row>
      <Row label="完成">
        <ProgressRing label="上传完成" value={100} state="success" />
      </Row>
      <Row label="失败，点按重试">
        <ProgressRing label="上传失败" value={60} state="error" onRetry={() => {}} />
      </Row>
      <Row label="失败，不能重试">
        <ProgressRing label="上传失败" value={60} state="error" />
      </Row>
      <Row label="会动的">
        <ProgressRingDemoLive />
      </Row>
    </>
  );
}
