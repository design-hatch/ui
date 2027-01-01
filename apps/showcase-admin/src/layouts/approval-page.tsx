import { CircleCheck, Ellipsis } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@ui/admin/button";
import { Card } from "@ui/admin/card";
import { Copyable, DescriptionItem, DescriptionList } from "@ui/admin/description-list";
import { DropdownMenu, MenuDivider, MenuItem } from "@ui/admin/dropdown-menu";
import { IconButton } from "@ui/admin/icon-button";
import { PageState } from "@ui/admin/page-state";
import { Steps } from "@ui/admin/steps";
import { Tag } from "@ui/admin/tag";
import { toast } from "@ui/admin/toast";
import type { Approval, ApprovalField } from "./approval";
import { progressOf } from "./approval-progress.ts";
import { CommentForm } from "./comment-form";
import { ContentRecords } from "./content-records";
import { AttachmentsCard } from "./detail-cards";
import { DetailFrame } from "./detail-frame";
import { ExpenseTable, ExpenseTotal } from "./expense-table";
import { RejectDialog } from "./reject-dialog";
import { type ApprovalActions, useApprovals } from "./use-approvals";
import { useControlSize, useScreen } from "./use-screen";

const notYet = () => toast.text("这里还没做");

/** 编号已经写在页头。金额是最先要看的，提到第一行 */
const fieldsOf = ({ by, department, fields }: Approval): readonly ApprovalField[] => {
  const isTotal = ({ label }: ApprovalField) => label === "合计金额";
  return [
    { label: "申请人", value: by },
    { label: "部门", value: department },
    ...fields.filter(isTotal),
    ...fields.filter((field) => !isTotal(field)),
  ];
};

/** 审批页：左边看内容，右边看进度和讨论。处理完自动进入下一条 */
export function ApprovalPage({
  approvals,
  now,
  me,
  rejecting,
  onShow,
  onBack,
  ...actions
}: ApprovalActions & {
  /** 排着队的，打开的是第一条 */
  approvals: readonly Approval[];
  now: string;
  /** 登录的人 */
  me: string;
  /** 打开时就弹着拒绝的对话框，里面写着这个原因 */
  rejecting?: string;
  /** 换了一条，外面的面包屑跟着换。都处理完了是空的 */
  onShow?: (approval: Approval | undefined) => void;
  onBack: () => void;
}) {
  const list = useApprovals(approvals, { now, me, ...actions });
  const { item } = list;
  /** 正在拒绝哪一条。拒绝成功后页面先换到下一条，对话框再关，所以要自己记着 */
  const [asking, setAsking] = useState(
    rejecting !== undefined && item ? { target: item, reason: rejecting } : undefined,
  );
  const box = useRef<HTMLDivElement>(null);

  // 换了一条，焦点放到新的标题上：先念是哪一条，也免得按住回车把没看过的一起同意了
  const toTitle = () => {
    const title = box.current?.querySelector("h1");
    if (title) title.tabIndex = -1;
    return title;
  };
  const shown = useRef(item?.id);
  useEffect(() => {
    if (shown.current === item?.id) return;
    shown.current = item?.id;
    toTitle()?.focus({ preventScroll: true });
    onShow?.(item);
  });

  const approve = async (target: Approval) => {
    const reason = await list.decide(target, { passed: true });
    if (reason) toast.error(`没有同意：${reason}`);
  };

  return (
    <div ref={box} className="flex min-h-0 flex-1 flex-col">
      {item ? (
        // 换了一条就从头看起
        <Shown
          key={item.id}
          item={item}
          now={now}
          list={list}
          onApprove={() => approve(item)}
          onReject={() => setAsking({ target: item, reason: "" })}
          onBack={onBack}
        />
      ) : (
        <DetailFrame title="待审批" onBack={onBack}>
          <PageState
            icon={CircleCheck}
            title="都处理完了"
            message="有新的申请时，会出现在这里和工作台。"
            actions={
              <Button variant="outline" onClick={() => list.show(approvals[0]?.id)}>
                看处理过的
              </Button>
            }
            className="mt-16"
          />
        </DetailFrame>
      )}
      <RejectDialog
        target={asking?.target}
        reason={asking?.reason}
        onClose={() => setAsking(undefined)}
        onReject={async (rejection) =>
          asking && list.decide(asking.target, { passed: false, ...rejection })
        }
        focusAfterReject={toTitle}
      />
    </div>
  );
}

const TAGS = {
  waiting: { tone: "warning", text: "待审批" },
  passed: { tone: "success", text: "已同意" },
  rejected: { tone: "error", text: "已拒绝" },
} as const;

function Shown({
  item,
  now,
  list,
  onApprove,
  onReject,
  onBack,
}: {
  item: Approval;
  now: string;
  list: ReturnType<typeof useApprovals>;
  onApprove: () => void;
  onReject: () => void;
  onBack: () => void;
}) {
  const { previous, next, deciding } = list;
  const phone = useScreen() === "phone";
  const size = useControlSize();
  const { steps, current, error } = progressOf(item, now);
  const said = item.records.filter(({ comment }) => comment);
  const tag = TAGS[!item.decided ? "waiting" : item.decided.passed ? "passed" : "rejected"];
  return (
    <DetailFrame
      title={item.title}
      status={
        <Tag size="sm" tone={tag.tone}>
          {tag.text}
        </Tag>
      }
      meta={
        <>
          <Copyable label="编号" text={item.code}>
            编号 {item.code}
          </Copyable>
          <span>
            {item.by} 提交于 {item.submitted}
          </span>
        </>
      }
      more={
        <DropdownMenu
          align="end"
          trigger={
            <IconButton icon={Ellipsis} variant={phone ? "ghost" : "outline"} label="更多操作" />
          }
        >
          <MenuItem disabled={!previous} onSelect={() => list.show(previous?.id)}>
            上一条
          </MenuItem>
          <MenuItem disabled={!next} onSelect={() => list.show(next?.id)}>
            下一条
          </MenuItem>
          <MenuDivider />
          <MenuItem onSelect={notYet}>转交给别人</MenuItem>
          <MenuItem onSelect={notYet}>打印</MenuItem>
        </DropdownMenu>
      }
      actions={
        !item.decided && (
          <>
            <Button variant="outline" size={size} disabled={deciding} onClick={onReject}>
              拒绝
            </Button>
            <Button size={size} loading={deciding} onClick={onApprove}>
              同意
            </Button>
          </>
        )
      }
      onBack={onBack}
    >
      <div className="grid items-start gap-4 max-md:gap-3 xl:grid-cols-[minmax(0,762fr)_minmax(20rem,374fr)]">
        <div className="flex min-w-0 flex-col gap-4 max-md:gap-3">
          <Card title="申请内容">
            <DescriptionList>
              {fieldsOf(item).map(({ label, value }) => (
                <DescriptionItem key={label} label={label}>
                  {value}
                </DescriptionItem>
              ))}
            </DescriptionList>
          </Card>
          {item.expenses && (
            <Card title="费用明细">
              <ExpenseTable expenses={item.expenses} />
              <ExpenseTotal expenses={item.expenses} />
            </Card>
          )}
          {item.attachments && <AttachmentsCard detail={{ attachments: item.attachments }} />}
        </div>
        <div className="flex min-w-0 flex-col gap-4 max-md:gap-3">
          <Card title="审批进度">
            <Steps
              variant="vertical"
              label="审批进度"
              items={steps}
              current={current}
              error={error}
            />
          </Card>
          <Card title="讨论">
            {said.length > 0 && <ContentRecords records={said} now={now} />}
            <CommentForm
              draft={list.draft}
              onDraftChange={list.setDraft}
              sending={list.sending}
              onSend={(text) => list.comment(item, text)}
            />
          </Card>
        </div>
      </div>
    </DetailFrame>
  );
}
