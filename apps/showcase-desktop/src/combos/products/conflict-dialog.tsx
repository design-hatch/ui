import { useState } from "react";
import { Button } from "@ui/desktop/button";
import { ConflictDialog, type Version } from "../../components/conflict-dialog";
import { Row } from "../../row";

const wait = (time = 1200) => new Promise<void>((resolve) => setTimeout(resolve, time));

const MINE: Version = { time: "今天 14:20", detail: "张三 · 2.4 MB" };
const THEIRS: Version = { time: "今天 14:26", detail: "李四 · 2.3 MB" };

function Conflict({ label, fails = false }: { label: string; fails?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {label}
      </Button>
      <ConflictDialog
        open={open}
        onOpenChange={setOpen}
        name="项目计划"
        mine={MINE}
        theirs={THEIRS}
        latest="theirs"
        onResolve={async () => {
          await wait();
          return fails ? "没有处理好：连接超时" : undefined;
        }}
      />
    </>
  );
}

export function ConflictDialogDemo() {
  return (
    <Row label="打开看">
      <Conflict label="处理冲突" />
      <Conflict label="没处理好" fails />
    </Row>
  );
}
