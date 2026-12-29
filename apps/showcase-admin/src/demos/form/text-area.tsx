import { useState } from "react";
import { TextArea } from "@/components/ui/text-area";
import { Row } from "../../row";

export function TextAreaDemo() {
  const [note, setNote] = useState("");
  const [long, setLong] = useState("第一行写结论，第二行写原因，方便其他人快速看懂。");
  return (
    <>
      <Row label="默认">
        <TextArea
          aria-label="说明"
          placeholder="请输入说明"
          value={note}
          onValueChange={setNote}
          className="w-80"
        />
      </Row>
      <Row label="计数">
        <TextArea
          aria-label="最多 28 字"
          value={long}
          onValueChange={setLong}
          max={28}
          error={Array.from(long).length > 28}
          className="w-80"
        />
      </Row>
      <Row label="状态">
        <TextArea aria-label="错误" error value="太短" onValueChange={() => {}} className="w-60" />
        <TextArea
          aria-label="禁用"
          disabled
          value="不能改"
          onValueChange={() => {}}
          className="w-60"
        />
      </Row>
    </>
  );
}
