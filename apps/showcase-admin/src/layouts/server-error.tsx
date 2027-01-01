import { Check, Copy } from "lucide-react";
import { type ReactElement, useEffect, useRef, useState } from "react";
import { Button } from "@ui/admin/button";
import { IconButton } from "@ui/admin/icon-button";
import { PageState } from "@ui/admin/page-state";
import { toast } from "@ui/admin/toast";
import { PageBody } from "./page-body";
import { type Submit, useSubmit } from "./use-submit";

export type ServerErrorProps = {
  /** 占 144×144 的插画 */
  illustration: ReactElement;
  /** 错误编号，报给技术支持时用 */
  code: string;
  /** 重新打开这一页。还是不行就返回原因 */
  onRetry: Submit;
  onHome: () => void;
};

/** 服务出错，整页打不开。错误编号能一键复制，方便报给技术支持 */
export function ServerError({ illustration, code, onRetry, onHome }: ServerErrorProps) {
  const { status, failure, failures, submit } = useSubmit(onRetry);
  useEffect(() => {
    if (failures > 0 && failure) toast.error(failure);
  }, [failures, failure]);

  return (
    <PageBody>
      <div className="flex min-h-full flex-col items-center justify-center">
        <PageState
          size="lg"
          icon={illustration}
          title="页面出错了"
          description="已经记录了这个问题，稍后重试。"
          actions={
            <>
              <Button loading={status !== "idle"} onClick={() => submit()}>
                重试
              </Button>
              <Button variant="outline" onClick={onHome}>
                返回首页
              </Button>
            </>
          }
        />
        <ErrorCode code={code} />
      </div>
    </PageBody>
  );
}

/** 复制好以后，图标换成勾停这么久 */
const DONE = 2000;

function ErrorCode({ code }: { code: string }) {
  const text = useRef<HTMLSpanElement>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), DONE);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success("已复制错误编号");
    } catch {
      // 浏览器不让写剪贴板时，把编号选中，按一下快捷键就能复制
      if (text.current) getSelection()?.selectAllChildren(text.current);
      toast.error("没有复制成功，已经选中编号，请手动复制");
    }
  };
  return (
    <p className="flex items-center gap-2 font-ui-number text-ui-sm text-ui-text-secondary">
      <span>
        错误编号 <span ref={text}>{code}</span>
      </span>
      <IconButton size="sm" icon={copied ? Check : Copy} label="复制错误编号" onClick={copy} />
    </p>
  );
}
