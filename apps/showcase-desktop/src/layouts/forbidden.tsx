import { Lock } from "lucide-react";
import { useRef } from "react";
import { Button } from "@ui/desktop/button";
import { Breadcrumb, type Crumb } from "@ui/desktop/breadcrumb";
import { EmptyState } from "@ui/desktop/empty-state";
import { toast } from "@ui/desktop/toast";
import { Toolbar } from "@ui/desktop/toolbar";
import { ContentColumn } from "./content-column";
import { useHere } from "./use-here";
import { type Submit, useSubmit } from "./use-submit";

export type ForbiddenProps = {
  /** 从最上级到打不开的这一份 */
  path: readonly Crumb[];
  /** 归谁管，向谁申请 */
  owner: string;
  /** 已经申请过了，等对方同意。同意以后由外面换成内容 */
  applied: boolean;
  onApply: Submit;
};

/** 没有查看权限：写清归谁管，能直接申请。路径留着，点上一级就能回去 */
export function Forbidden({ path, owner, applied, onApply }: ForbiddenProps) {
  const here = useHere();
  const box = useRef<HTMLDivElement>(null);
  const { status, submit } = useSubmit(async () => {
    const reason = await onApply();
    if (reason) toast.error(`没有发出申请：${reason}`);
    // 人已经去了别的页面，这里的字看不到了
    else if (!here.current) toast.success(`已经向${owner}申请`);
    // “已申请”点不了了，焦点留在这一块里
    else if (box.current?.contains(document.activeElement)) box.current.focus();
    return reason;
  });
  return (
    <ContentColumn toolbar={<Toolbar title={<Breadcrumb items={path} />} />}>
      <h1 className="sr-only">{path.at(-1)?.label}</h1>
      <div
        ref={box}
        tabIndex={-1}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto p-6 outline-none"
      >
        <EmptyState
          icon={Lock}
          title="没有查看权限"
          announce
          message={
            applied
              ? `已经告诉${owner}了，同意以后这里会自动打开。`
              : `这份内容由${owner}管理，可以向${owner}申请。`
          }
          actions={
            <Button loading={status === "busy"} disabled={applied} onClick={() => void submit()}>
              {applied ? "已申请" : "申请权限"}
            </Button>
          }
          className="my-auto shrink-0"
        />
      </div>
    </ContentColumn>
  );
}
