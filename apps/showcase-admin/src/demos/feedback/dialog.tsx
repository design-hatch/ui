import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { NewCategoryDialog } from "../../layouts/new-category-dialog";
import { Row } from "../../row";

const TODOS = ["差旅报销申请", "秋季活动方案", "供应商名单更新"];

export function DialogDemo() {
  return (
    <>
      <Sizes />
      <Handling />
    </>
  );
}

function Sizes() {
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

/** 处理完，打开它的按钮就没了：焦点放到剩下的第一个上，都没了就放到“再来一遍” */
function Handling() {
  const [todos, setTodos] = useState(TODOS);
  const [current, setCurrent] = useState("");
  const [open, setOpen] = useState(false);
  const handled = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  return (
    <Row label="处理完，按钮会消失">
      <div ref={box} className="flex flex-wrap gap-2">
        {todos.map((name) => (
          <Button
            key={name}
            variant="outline"
            onClick={() => {
              handled.current = false;
              setCurrent(name);
              setOpen(true);
            }}
          >
            {name}
          </Button>
        ))}
        {todos.length === 0 && (
          <Button variant="outline" onClick={() => setTodos(TODOS)}>
            再来一遍
          </Button>
        )}
      </div>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={current}
        focusAfterClose={() => (handled.current ? box.current?.querySelector("button") : undefined)}
        footer={
          <Button
            onClick={() => {
              handled.current = true;
              setTodos(todos.filter((name) => name !== current));
              setOpen(false);
            }}
          >
            同意
          </Button>
        }
      >
        <p className="text-ui-md text-ui-text-primary">同意以后，这一件就从列表里去掉。</p>
      </Dialog>
    </Row>
  );
}
