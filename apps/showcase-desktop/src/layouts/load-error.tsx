import { CircleAlert } from "lucide-react";
import { useState } from "react";
import { Button } from "@ui/desktop/button";
import { ActionRow } from "@ui/desktop/action-row";
import { Dialog, DialogClose, DialogSubmit } from "@ui/desktop/dialog";
import { PageState } from "@ui/desktop/page-state";
import { toast } from "@ui/desktop/toast";
import { type Submit, useSubmit } from "./use-submit";

export type LoadErrorProps = {
  /** 再取一次。取到了返回 undefined，外面换成内容 */
  onRetry: Submit;
  /** 给客服和开发看的：时间、错误代码、请求编号 */
  detail: string;
};

/** 连着几次没加载出来才给看详情 */
const TIMES = 3;

/** 内容没有加载出来，放在内容卡片里。第一次没成功就算一次，三次以后多一个“查看详情” */
export function LoadError({ onRetry, detail }: LoadErrorProps) {
  const { status, failures, submit } = useSubmit(onRetry, "没有加载出来");
  const [open, setOpen] = useState(false);
  return (
    <>
      <PageState
        icon={CircleAlert}
        title="没有加载出来"
        announce
        message={
          failures > 1
            ? `重试了 ${failures - 1} 次还是没有成功，请检查网络。`
            : "可能是网络不稳定，请稍后重试。"
        }
        actions={
          <>
            <Button loading={status === "busy"} onClick={() => void submit()}>
              重试
            </Button>
            {failures >= TIMES && (
              <Button variant="ghost" onClick={() => setOpen(true)}>
                查看详情
              </Button>
            )}
          </>
        }
        className="my-auto shrink-0"
      />
      <Dialog
        open={open}
        onOpenChange={setOpen}
        classNames={{ panel: "w-110" }}
        title="没有加载出来"
        message="一直不行的话，把下面这段发给客服。"
        onSubmit={async () => {
          try {
            await navigator.clipboard.writeText(detail);
          } catch {
            return "没有复制成功，请选中文字再复制";
          }
          toast.success("已复制");
        }}
        actions={
          <ActionRow
            primary={<DialogSubmit>复制</DialogSubmit>}
            cancel={<DialogClose>关闭</DialogClose>}
          />
        }
      >
        <pre className="rounded-ui-md bg-ui-bg-sunken ground-ui-sunken p-3 font-ui-sans text-ui-xs wrap-anywhere whitespace-pre-wrap text-ui-text-primary select-text forced-colors:border">
          {detail}
        </pre>
      </Dialog>
    </>
  );
}
