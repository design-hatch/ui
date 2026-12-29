import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Steps } from "@/components/ui/steps";
import { Row } from "../../row";

const STEPS = [
  { label: "基本信息", description: "名称和负责人" },
  { label: "填写内容", description: "正文和附件" },
  { label: "确认发布", description: "检查后发布" },
];
const PROGRESS = [
  { label: "提交申请", description: "张三 · 2026-12-21 10:24" },
  { label: "部门审批", description: "李四 · 2026-12-22 09:10" },
  { label: "财务审批", description: "等待赵六处理" },
  { label: "完成" },
];

export function StepsDemo() {
  const [current, setCurrent] = useState(1);
  const next = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Row label="分步填写，做过的能点回去">
        <Steps
          steps={STEPS}
          current={current}
          onSelect={(index) => {
            setCurrent(index);
            next.current?.focus();
          }}
          className="w-full"
        />
        <Button
          variant="outline"
          disabled={current === 0}
          onClick={() => setCurrent((step) => step - 1)}
        >
          上一步
        </Button>
        <Button
          ref={next}
          disabled={current === STEPS.length}
          onClick={() => setCurrent((step) => step + 1)}
        >
          {current < STEPS.length - 1 ? "下一步" : "完成"}
        </Button>
      </Row>
      <Row label="出错">
        <Steps error steps={STEPS} current={1} className="w-full" />
      </Row>
      <Row label="流程进度">
        <Steps orientation="vertical" steps={PROGRESS} current={2} className="w-60" />
        <Steps error orientation="vertical" steps={PROGRESS} current={2} className="w-60" />
      </Row>
    </>
  );
}
