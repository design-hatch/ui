import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { NewCategoryDialog } from "../layouts/new-category-dialog";
import { Row } from "../row";

export function DialogDemo() {
  const [creating, setCreating] = useState(false);
  const [reading, setReading] = useState(false);
  return (
    <Row label="点开看">
      <Button variant="outline" onClick={() => setCreating(true)}>
        表单，宽 480
      </Button>
      <Button variant="outline" onClick={() => setReading(true)}>
        说明，宽 640
      </Button>
      <NewCategoryDialog open={creating} onOpenChange={setCreating} />
      <Dialog
        open={reading}
        onOpenChange={setReading}
        title="导入前先看"
        size="lg"
        footer={<Button onClick={() => setReading(false)}>开始导入</Button>}
      >
        {["表头要和模板一致，不要改名。", "一次最多导入 5,000 行。", "重复的编号会被跳过。"].map(
          (line) => (
            <p key={line} className="text-ui-md text-ui-text-primary">
              {line}
            </p>
          ),
        )}
      </Dialog>
    </Row>
  );
}
