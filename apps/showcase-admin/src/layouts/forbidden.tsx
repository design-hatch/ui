import { type ReactNode, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { PageStatus } from "@/components/ui/page-status";
import { toast } from "@/components/ui/toast";
import { PageBody } from "./page-body";
import { type Submit, useSubmit } from "./use-submit";

export type ForbiddenProps = {
  /** 占 144×144 的插画 */
  illustration: ReactNode;
  /** 看不了的是哪一页，例如“财务报表” */
  page: string;
  /** 向谁申请，例如“管理员张三” */
  approver: string;
  onRequest: Submit;
  onBack: () => void;
};

/** 没有权限看这一页。说明缺什么、找谁要，能当场申请；申请过就不能再点 */
export function Forbidden({ illustration, page, approver, onRequest, onBack }: ForbiddenProps) {
  const { status, failure, failures, submit } = useSubmit(onRequest);
  const request = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const requested = status === "done";

  useEffect(() => {
    if (failures > 0 && failure) toast.error(failure);
  }, [failures, failure]);

  // 申请好以后按钮不能点了，焦点会丢，挪到旁边那个。已经去了别处的不动
  useEffect(() => {
    const { activeElement, body } = document;
    if (requested && (activeElement === request.current || activeElement === body))
      back.current?.focus();
  }, [requested]);

  return (
    <PageBody>
      <div className="flex min-h-full flex-col items-center justify-center">
        <PageStatus
          type="forbidden"
          illustration={illustration}
          title={`你没有查看${page}的权限`}
          description={
            <span role="status">
              {requested
                ? `已向${approver}申请，通过后会通知你。`
                : `需要查看时，向${approver}申请，通过后会通知你。`}
            </span>
          }
          actions={
            <>
              <Button
                ref={request}
                loading={status === "busy"}
                disabled={requested}
                onClick={() => submit()}
              >
                {requested ? "已申请" : "申请权限"}
              </Button>
              <Button ref={back} variant="outline" onClick={onBack}>
                返回上一页
              </Button>
            </>
          }
        />
      </div>
    </PageBody>
  );
}
