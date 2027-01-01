import { useEffect, useRef, useState } from "react";
import { Banner } from "@ui/admin/banner";
import { Button } from "@ui/admin/button";
import { DescriptionItem, DescriptionList } from "@ui/admin/description-list";
import { Dialog } from "@ui/admin/dialog";
import { Field } from "@ui/admin/field";
import type { TagTone } from "@ui/admin/tag";
import { TextArea } from "@ui/admin/text-area";
import { toast } from "@ui/admin/toast";
import type { RejectTo } from "./approval-progress.ts";
import { useLeaveGuard } from "./leave-dialog";
import { RejectDialog } from "./reject-dialog";

export type TodoKind = "审批" | "核对" | "填写";

export type Todo = {
  id: string;
  title: string;
  kind: TodoKind;
  /** 谁提交的 */
  from: string;
  /** 什么时候截止，写法是 2026-12-23 18:00 */
  due: string;
  /** 处理前要看的内容 */
  details: readonly { label: string; value: string }[];
  /** 处理完才有 */
  done?: TodoResult;
};

export type TodoResult = {
  passed: boolean;
  note: string;
  /** 审批拒绝后退回到哪里 */
  to?: RejectTo;
  at: string;
};

export const KINDS: Readonly<
  Record<
    TodoKind,
    { tone: TagTone; pass: string; passed: string; reject?: string; rejected: string; note: string }
  >
> = {
  审批: {
    tone: "brand",
    pass: "同意",
    passed: "已同意",
    reject: "拒绝",
    rejected: "已拒绝",
    note: "意见",
  },
  核对: {
    tone: "warning",
    pass: "核对无误",
    passed: "核对无误",
    reject: "有问题",
    rejected: "有问题",
    note: "说明",
  },
  填写: { tone: "neutral", pass: "提交", passed: "已提交", rejected: "", note: "填写内容" },
};

/**
 * 处理一件待办：看完内容，同意或者拒绝。审批的拒绝再开一个对话框写原因，写过的意见带过去；
 * 核对的有问题直接在这里写明；填写的只有提交，内容必填
 */
export function HandleTodoDialog({
  todo,
  onClose,
  onHandle,
  focusAfterHandle,
}: {
  /** 正在处理哪一件，没有时是关着的 */
  todo: Todo | undefined;
  onClose: () => void;
  /** 没成功时返回原因 */
  onHandle: (todo: Todo, result: Omit<TodoResult, "at">) => Promise<string | void>;
  /** 处理完这一行就没了，焦点放到哪里 */
  focusAfterHandle: () => HTMLElement | null | undefined;
}) {
  // 离开的动画播完之前，里面还留着刚才那一件
  const [shown, setShown] = useState(todo);
  const [note, setNote] = useState("");
  const [missing, setMissing] = useState(false);
  const [busy, setBusy] = useState<"pass" | "reject">();
  const [problem, setProblem] = useState<string>();
  /** 叠在上面的拒绝对话框 */
  const [rejecting, setRejecting] = useState(false);
  const handled = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  // 每次打开都重新来过，再点开同一件也是
  const [opened, setOpened] = useState(todo !== undefined);
  if (opened !== (todo !== undefined)) {
    setOpened(todo !== undefined);
    if (todo) {
      setShown(todo);
      setNote("");
      setMissing(false);
      setProblem(undefined);
    }
  }
  useEffect(() => {
    if (todo) handled.current = false;
  }, [todo]);
  const { leave, guard } = useLeaveGuard(note.trim() !== "", onClose, {
    message: "还没有提交，关闭后写好的内容会丢失。",
    stay: "继续处理",
  });

  if (!shown) return null;
  const words = KINDS[shown.kind];
  const approving = shown.kind === "审批";
  const finish = (passed: boolean) => {
    handled.current = true;
    onClose();
    toast.success(`${passed ? words.passed : words.rejected}：${shown.title}`);
  };
  const handle = async (passed: boolean) => {
    if (!todo || busy) return;
    setProblem(undefined);
    if (!note.trim() && (!passed || !words.reject)) {
      setMissing(true);
      box.current?.querySelector("textarea")?.focus();
      return;
    }
    setBusy(passed ? "pass" : "reject");
    const reason = await onHandle(todo, { passed, note: note.trim() }).catch(() => "请再试一次");
    setBusy(undefined);
    if (reason) return setProblem(reason);
    finish(passed);
  };

  return (
    <Dialog
      open={todo !== undefined}
      onOpenChange={leave}
      title={shown.title}
      busy={busy !== undefined}
      focusAfterClose={() => (handled.current ? focusAfterHandle() : undefined)}
      actions={
        <>
          {words.reject && (
            <Button
              variant="outline"
              loading={busy === "reject"}
              disabled={busy === "pass"}
              onClick={() => (approving ? setRejecting(true) : handle(false))}
            >
              {words.reject}
            </Button>
          )}
          <Button
            loading={busy === "pass"}
            disabled={busy === "reject"}
            onClick={() => handle(true)}
          >
            {words.pass}
          </Button>
        </>
      }
    >
      <div ref={box} className="flex flex-col gap-4">
        {problem && (
          <Banner
            tone="error"
            title={`没有提交成功：${problem}`}
            onClose={() => setProblem(undefined)}
          />
        )}
        <DescriptionList columns={1}>
          <DescriptionItem label="提交人">{shown.from}</DescriptionItem>
          {shown.details.map(({ label, value }) => (
            <DescriptionItem key={label} label={label}>
              {value}
            </DescriptionItem>
          ))}
        </DescriptionList>
        <Field
          label={words.note}
          required={!words.reject}
          description={!approving && words.reject && `点“${words.reject}”时要写原因`}
          error={missing && !note.trim() ? (words.reject ? "请写明原因" : "请填写内容") : undefined}
        >
          <TextArea value={note} onValueChange={setNote} max={200} readOnly={busy !== undefined} />
        </Field>
      </div>
      {guard}
      <RejectDialog
        target={rejecting ? { by: shown.from } : undefined}
        reason={note}
        onClose={() => setRejecting(false)}
        onReject={async ({ reason, to }) => {
          const failure = await onHandle(shown, { passed: false, note: reason, to });
          if (!failure) finish(false);
          return failure;
        }}
        focusAfterReject={focusAfterHandle}
      />
    </Dialog>
  );
}
