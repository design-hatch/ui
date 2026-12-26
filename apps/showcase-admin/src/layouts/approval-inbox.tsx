import { CircleCheck, MousePointerClick } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { type DescriptionItem, DescriptionList } from "@/components/ui/description-list";
import { EmptyState } from "@/components/ui/empty-state";
import { ListGroup, ListItem } from "@/components/ui/list-item";
import { SearchField } from "@/components/ui/search-field";
import { Tag } from "@/components/ui/tag";
import { toast } from "@/components/ui/toast";
import { attempt, type Request, wait } from "./attempt";
import { type ContentRecord, ContentRecords } from "./content-records";
import { listTime } from "./content-filter";
import { type Expense, ExpenseTable } from "./expense-table";

export type Approval = {
  id: string;
  title: string;
  /** 谁提交的 */
  by: string;
  submitted: string;
  /** 列表里的一句话 */
  summary: string;
  unread?: boolean;
  fields: readonly DescriptionItem[];
  expenses?: readonly Expense[];
  /** 从旧到新 */
  records: readonly ContentRecord[];
};

export type Decision = "同意" | "拒绝";

/** 左边选一条，右边看详情和处理。处理完自动跳到下一条 */
export function ApprovalInbox({
  approvals,
  now,
  onDecide = () => wait(600),
}: {
  approvals: readonly Approval[];
  now: string;
  /** 同意或拒绝一条。没做成时返回原因，这一条留着 */
  onDecide?: Request<[approval: Approval, decision: Decision]>;
}) {
  const [items, setItems] = useState(approvals);
  const [current, setCurrent] = useState(approvals[0]?.id);
  const [typed, setTyped] = useState("");
  const [keyword, setKeyword] = useState("");
  /** 正在同意哪一条 */
  const [approving, setApproving] = useState<string>();
  const [rejecting, setRejecting] = useState<Approval>();
  const [confirming, setConfirming] = useState(false);
  /** 处理完一条，焦点放到这里 */
  const start = useRef<HTMLParagraphElement>(null);

  const text = keyword.trim();
  const shown = items.filter(({ title, by }) => title.includes(text) || by.includes(text));
  const item = items.find(({ id }) => id === current);

  const select = (id: string | undefined) => {
    setCurrent(id);
    setItems((before) => before.map((one) => (one.id === id ? { ...one, unread: false } : one)));
  };
  // 等接口时可能又换了一条、改了搜索，所以处理完要看最新的
  const latest = useRef({ shown, current });
  latest.current = { shown, current };

  const decide = async (target: Approval, decision: Decision) => {
    const reason = await attempt(() => onDecide(target, decision));
    if (reason) {
      toast.error(`没有${decision}：${reason}`);
      return false;
    }
    const { shown, current } = latest.current;
    const index = shown.findIndex(({ id }) => id === target.id);
    setItems((before) => before.filter(({ id }) => id !== target.id));
    if (current === target.id) select((shown[index + 1] ?? shown[index - 1])?.id);
    toast.success(`已${decision}“${target.title}”`);
    return true;
  };
  const approve = async (target: Approval) => {
    if (approving) return;
    setApproving(target.id);
    // 焦点放到下一条的开头，先念是什么，再按两下 Tab 就到“同意”。
    // 不留在按钮上，免得按住回车或者连点，把没看过的也同意了
    if ((await decide(target, "同意")) && start.current) start.current.focus();
    setApproving(undefined);
  };

  return (
    <div className="flex min-h-0 flex-1">
      <div className="flex w-90 shrink-0 flex-col border-r border-ui-border-default">
        <div className="flex shrink-0 flex-col gap-3 border-b border-ui-border-default p-4">
          <div className="flex items-center justify-between">
            <h1 className="text-ui-lg font-semibold text-ui-text-primary">待审批</h1>
            <span className="text-ui-sm text-ui-text-secondary">{items.length} 项</span>
          </div>
          <SearchField
            placeholder="搜索标题或提交人"
            value={typed}
            onValueChange={setTyped}
            onSearch={setKeyword}
          />
        </div>
        <div className="relative min-h-0 flex-1 overflow-y-auto p-2">
          {shown.length > 0 ? (
            <ListGroup label="待审批" className="gap-1">
              {shown.map((one) => (
                <ListItem
                  key={one.id}
                  title={one.title}
                  description={one.summary}
                  avatar={{ name: one.by }}
                  time={listTime(one.submitted, now)}
                  unread={one.unread}
                  selected={one.id === current}
                  onClick={() => select(one.id)}
                />
              ))}
            </ListGroup>
          ) : (
            items.length > 0 && (
              <EmptyState
                type="noresult"
                size="sm"
                title="没有找到"
                description="换个标题或提交人试试。"
                className="mx-auto"
              />
            )
          )}
        </div>
      </div>
      <section aria-label="申请详情" className="relative flex min-w-0 flex-1 flex-col">
        {/* 里面没有按钮，也一直都在：确认框关掉时，焦点才不会落到下一条的“拒绝”上 */}
        <p ref={start} tabIndex={-1} className="sr-only">
          {item ? `${item.title}，${item.by}提交` : "没有打开的申请"}
        </p>
        {item ? (
          <>
            <div className="flex shrink-0 items-center gap-3 border-b border-ui-border-default px-6 py-4">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-ui-xl font-semibold text-ui-text-primary">
                    {item.title}
                  </h2>
                  <Tag size="sm" tone="warning">
                    待审批
                  </Tag>
                </div>
                <p className="text-ui-sm text-ui-text-secondary">
                  {item.by} 提交于 {item.submitted}
                </p>
              </div>
              <Button
                variant="outline"
                disabled={approving === item.id}
                onClick={() => {
                  setRejecting(item);
                  setConfirming(true);
                }}
              >
                拒绝
              </Button>
              <Button loading={approving === item.id} onClick={() => approve(item)}>
                同意
              </Button>
            </div>
            {/* 换了一条就从头看起 */}
            <div
              key={item.id}
              className="relative flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-6"
            >
              <DescriptionList items={item.fields} />
              {item.expenses && (
                <>
                  <h3 className="text-ui-md font-semibold text-ui-text-primary">费用明细</h3>
                  <ExpenseTable expenses={item.expenses} />
                </>
              )}
              <h3 className="text-ui-md font-semibold text-ui-text-primary">操作记录</h3>
              <ContentRecords records={item.records} now={now} />
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center">
            {items.length > 0 ? (
              <EmptyState
                icon={MousePointerClick}
                title="选一条查看"
                description="从左边选一条申请，在这里看详情和处理。"
              />
            ) : (
              <EmptyState
                icon={CircleCheck}
                title="都处理完了"
                description="有新的申请时，会出现在左边。"
              />
            )}
          </div>
        )}
      </section>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`拒绝“${rejecting?.title}”？`}
        description={`${rejecting?.by}会收到通知，改好后可以重新提交。`}
        confirmLabel="拒绝"
        onConfirm={async () => (rejecting ? decide(rejecting, "拒绝") : undefined)}
        focusAfterConfirm={start}
      />
    </div>
  );
}
