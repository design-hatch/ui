import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { toast } from "@/components/ui/toast";
import { Row } from "../../row";

type Kind = "leave" | "remove" | "destroy" | "fail" | "next";

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 1200));

export function ConfirmDialogDemo() {
  const [kind, setKind] = useState<Kind>();
  /** 点了确认，等确认框关好再打开下一个 */
  const [agreed, setAgreed] = useState(false);
  const props = (own: Kind) => ({
    open: kind === own,
    onOpenChange: (open: boolean) => setKind(open ? own : undefined),
  });
  return (
    <Row label="点开看">
      <Button variant="outline" onClick={() => setKind("leave")}>
        普通
      </Button>
      <Button variant="outline" onClick={() => setKind("remove")}>
        危险
      </Button>
      <Button variant="outline" onClick={() => setKind("destroy")}>
        输入名称确认
      </Button>
      <Button variant="outline" onClick={() => setKind("fail")}>
        没成功，留着再试
      </Button>
      <Button variant="outline" onClick={() => setKind("next")}>
        关好以后接着问
      </Button>
      <ConfirmDialog
        {...props("leave")}
        title="离开此页面？"
        description="有 3 处修改还没有保存，离开后会丢失。"
        confirmLabel="离开"
        onConfirm={() => {}}
      />
      <ConfirmDialog
        {...props("remove")}
        type="danger"
        title="删除 3 项内容？"
        description="删除后不能恢复，引用它们的报表也会失效。"
        confirmLabel="删除"
        onConfirm={async () => {
          await wait();
          toast.success("已删除 3 项");
        }}
      />
      <ConfirmDialog
        {...props("destroy")}
        type="danger"
        title="永久删除“季度经营报表”？"
        description="会同时删除 12 个版本和 48 条评论，不能恢复。"
        typeToConfirm="季度经营报表"
        confirmLabel="永久删除"
        onConfirm={wait}
      />
      <ConfirmDialog
        {...props("fail")}
        type="danger"
        title="删除 3 项内容？"
        description="删除后不能恢复，引用它们的报表也会失效。"
        confirmLabel="删除"
        onConfirm={async () => {
          await wait();
          toast.error("删除失败，请重试");
          return false;
        }}
      />
      <ConfirmDialog
        {...props("next")}
        title="放弃没有保存的修改？"
        description="确认以后，等这个框关好再打开下一个，焦点不会被抢回来。"
        confirmLabel="放弃修改"
        onConfirm={() => setAgreed(true)}
        onClosed={() => {
          if (agreed) setKind("leave");
          setAgreed(false);
        }}
      />
    </Row>
  );
}
