import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loading } from "@/components/ui/loading";
import { Row } from "../../row";

/** 都要等 1 秒才显示 */
export function LoadingDemo() {
  const [open, setOpen] = useState(false);
  const start = (time: number) => {
    setOpen(true);
    setTimeout(() => setOpen(false), time);
  };
  return (
    <div className="flex flex-col gap-4">
      <Row label="列表底部">
        <Loading />
      </Row>
      <Row label="整页">
        <Loading type="page" />
      </Row>
      <Row label="遮挡操作">
        <Button variant="elevated" onClick={() => start(4000)}>
          要等 4 秒
        </Button>
        <Button variant="elevated" onClick={() => start(500)}>
          半秒就好，不显示
        </Button>
        <Loading type="overlay" open={open} label="正在提交…" />
      </Row>
    </div>
  );
}
