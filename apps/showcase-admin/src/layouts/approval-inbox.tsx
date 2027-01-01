import { ArrowLeft, CircleCheck, MousePointerClick } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@ui/admin/button";
import { Copyable, DescriptionItem, DescriptionList } from "@ui/admin/description-list";
import { cx } from "@ui/admin/lib";
import { ListGroup } from "@ui/admin/list-item";
import { PageState } from "@ui/admin/page-state";
import { SearchField } from "@ui/admin/search-field";
import { Tag } from "@ui/admin/tag";
import { toast } from "@ui/admin/toast";
import { NoResult } from "../components/page-states";
import { PersonRow } from "../components/person-row";
import type { Approval } from "./approval";
import { type Decision, verbOf } from "./approval-progress.ts";
import { attempt, type Request, wait } from "./attempt";
import { BottomBar } from "./bottom-bar";
import { listTime } from "./content-filter";
import { ContentRecords } from "./content-records";
import { ExpenseTable } from "./expense-table";
import { RejectDialog } from "./reject-dialog";
import { useControlSize, useScreen } from "./use-screen";

/** 左边选一条，右边看详情和处理。处理完自动跳到下一条。手机上先看列表，点一条再看详情 */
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
  const [current, setCurrent] = useState<string | undefined>(approvals[0]?.id);
  const [typed, setTyped] = useState("");
  const [keyword, setKeyword] = useState("");
  /** 正在同意哪一条 */
  const [approving, setApproving] = useState<string>();
  const [rejecting, setRejecting] = useState<Approval>();
  /** 手机上：点开了一条 */
  const [opened, setOpened] = useState(false);
  /** 处理完一条，焦点放到这里 */
  const start = useRef<HTMLParagraphElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const phone = useScreen() === "phone";

  const text = keyword.trim();
  const shown = items.filter(({ title, by }) => title.includes(text) || by.includes(text));
  const item = items.find(({ id }) => id === current);

  /** 手机上两栏只显示一栏，这时显示的是不是详情。全处理完了也显示那一栏，上面写着处理完了 */
  const reading = items.length === 0 || (opened && item !== undefined);
  const wasReading = useRef(reading);
  useEffect(() => {
    if (wasReading.current === reading) return;
    wasReading.current = reading;
    if (!phone) return;
    // 换了一栏，焦点跟过去：打开时放在详情开头，返回时放回那一条
    const row = shown.findIndex(({ id }) => id === current);
    const target = reading
      ? start.current
      : (list.current?.querySelectorAll("button")[row] ?? search.current);
    target?.focus();
  });

  const select = (id: string | undefined) => {
    setCurrent(id);
    setItems((before) => before.map((one) => (one.id === id ? { ...one, unread: false } : one)));
  };
  // 等接口时可能又换了一条、改了搜索，所以处理完要看最新的
  const latest = useRef({ shown, current });
  latest.current = { shown, current };
  /** 刚处理完的是不是正在看的那一条 */
  const movedOn = useRef(false);

  const decide = async (target: Approval, decision: Decision) => {
    const reason = await attempt(() => onDecide(target, decision));
    if (reason) return reason;
    const { shown, current } = latest.current;
    const index = shown.findIndex(({ id }) => id === target.id);
    setItems((before) => before.filter(({ id }) => id !== target.id));
    movedOn.current = current === target.id;
    if (current === target.id) select((shown[index + 1] ?? shown[index - 1])?.id);
    toast.success(`已${verbOf(decision)}“${target.title}”`);
  };
  const approve = async (target: Approval) => {
    if (approving) return;
    setApproving(target.id);
    const from = document.activeElement;
    // 焦点放到下一条的开头，先念是什么，再按两下 Tab 就到“同意”。
    // 不留在按钮上，免得按住回车或者连点，把没看过的也同意了
    const reason = await decide(target, { passed: true });
    // 等的时候已经去看别的、写别的了，就不拉回来
    const at = document.activeElement;
    if (reason) toast.error(`没有同意：${reason}`);
    else if (movedOn.current && (at === from || at === document.body)) start.current?.focus();
    setApproving(undefined);
  };

  const size = useControlSize();
  const actions = item && (
    <>
      <Button
        variant="outline"
        size={size}
        disabled={approving === item.id}
        onClick={() => setRejecting(item)}
      >
        拒绝
      </Button>
      <Button size={size} loading={approving === item.id} onClick={() => approve(item)}>
        同意
      </Button>
    </>
  );
  return (
    <div className="flex min-h-0 flex-1">
      {/* 手机上顶部栏里已经写着了，只留给读屏 */}
      {phone && <h1 className="sr-only">待审批</h1>}
      <div
        className={cx(
          "flex w-90 shrink-0 flex-col border-r border-ui-border-default max-lg:w-70 max-md:w-full max-md:border-r-0",
          reading && "max-md:hidden",
        )}
      >
        <div className="flex shrink-0 flex-col gap-3 border-b border-ui-border-default p-4">
          <div className="flex items-center justify-between">
            {!phone && <h1 className="text-ui-lg font-ui-semibold text-ui-text-primary">待审批</h1>}
            <span className="text-ui-sm text-ui-text-secondary">{items.length} 项</span>
          </div>
          <SearchField
            ref={search}
            placeholder="搜索标题或提交人"
            value={typed}
            onValueChange={setTyped}
            onSearch={setKeyword}
          />
        </div>
        <div ref={list} className="relative min-h-0 flex-1 overflow-y-auto p-2">
          {shown.length > 0 ? (
            <ListGroup label="待审批" className="gap-1">
              {shown.map((one) => (
                <PersonRow
                  key={one.id}
                  title={one.title}
                  description={one.summary}
                  name={one.by}
                  time={listTime(one.submitted, now)}
                  unread={one.unread}
                  selected={!phone && one.id === current}
                  onClick={() => {
                    select(one.id);
                    setOpened(true);
                  }}
                />
              ))}
            </ListGroup>
          ) : (
            items.length > 0 && (
              <NoResult size="sm" title="没有找到" message="换个标题或提交人试试。" />
            )
          )}
        </div>
      </div>
      <section
        aria-label="申请详情"
        className={cx("relative flex min-w-0 flex-1 flex-col", !reading && "max-md:hidden")}
      >
        {/* 里面没有按钮，也一直都在：对话框关掉时，焦点才不会落到下一条的“拒绝”上 */}
        <p ref={start} tabIndex={-1} className="sr-only">
          {item ? `${item.title}，${item.by}提交` : "没有打开的申请"}
        </p>
        {item ? (
          <>
            <div className="flex shrink-0 items-center gap-3 border-b border-ui-border-default px-6 py-4 max-md:px-4 max-md:py-3">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                {/* 写出字来，和顶部栏里回上一页的箭头分得开 */}
                {phone && (
                  <Button
                    variant="ghost"
                    size="sm"
                    flush
                    icon={ArrowLeft}
                    className="mb-1 self-start"
                    onClick={() => setOpened(false)}
                  >
                    返回列表
                  </Button>
                )}
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-ui-xl font-ui-semibold text-ui-text-primary">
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
              {!phone && actions}
            </div>
            {/* 换了一条就从头看起 */}
            <div
              key={item.id}
              className="relative flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-6 max-md:px-4 max-md:py-4"
            >
              <DescriptionList>
                <DescriptionItem label="申请编号">
                  <Copyable label="申请编号" text={item.code}>
                    {item.code}
                  </Copyable>
                </DescriptionItem>
                <DescriptionItem label="部门">{item.department}</DescriptionItem>
                {item.fields.map(({ label, value }) => (
                  <DescriptionItem key={label} label={label}>
                    {value}
                  </DescriptionItem>
                ))}
              </DescriptionList>
              {item.expenses && (
                <>
                  <h3 className="text-ui-md font-ui-semibold text-ui-text-primary">费用明细</h3>
                  <ExpenseTable expenses={item.expenses} brief />
                </>
              )}
              <h3 className="text-ui-md font-ui-semibold text-ui-text-primary">操作记录</h3>
              <ContentRecords records={item.records} now={now} />
            </div>
            {phone && <BottomBar>{actions}</BottomBar>}
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center">
            {items.length > 0 ? (
              <PageState
                icon={MousePointerClick}
                title="选一条查看"
                message="从左边选一条申请，在这里看详情和处理。"
              />
            ) : (
              <PageState
                icon={CircleCheck}
                title="都处理完了"
                message="有新的申请时，会出现在列表里。"
              />
            )}
          </div>
        )}
      </section>
      <RejectDialog
        target={rejecting}
        onClose={() => setRejecting(undefined)}
        onReject={async (rejection) =>
          rejecting && decide(rejecting, { passed: false, ...rejection })
        }
        // 手机上没有下一条时会回到列表，焦点由上面的 effect 放
        focusAfterReject={() => (start.current?.checkVisibility() ? start.current : search.current)}
      />
    </div>
  );
}
