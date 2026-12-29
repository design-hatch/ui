import { useRef, useState } from "react";

/** 提交给接口：成功什么都不返回，没成功返回写给用户看的原因 */
export type Submit<Value = void> = (value: Value) => Promise<string | undefined>;

/** 没连上接口、接口抛出错误时写的原因 */
export const NOT_SENT = "没有提交成功，请检查网络后重试";

/**
 * 提交一次，等结果的时候再点、再按回车都不算。抛出错误也接住，按钮不会一直停在加载。
 * 成功以后停在 done，不会再提交：多半由外面离开这一页，留在这一页的用 reset 重新开始
 */
export function useSubmit<Value = void>(onSubmit: Submit<Value>, firstFailure?: string) {
  const [status, setStatus] = useState<"idle" | "busy" | "done">("idle");
  const [failure, setFailure] = useState(firstFailure);
  /** 失败了几次。原因和上次一样时，靠它知道又失败了一次 */
  const [failures, setFailures] = useState(firstFailure ? 1 : 0);
  // 同一瞬间按两下，第二下还看不到新的 status
  const ready = useRef(true);
  /** 第几次。reset 以后，之前那一次的结果回来也不算 */
  const round = useRef(0);

  /** 成功时是 true */
  const submit = async (value: Value) => {
    if (!ready.current) return false;
    ready.current = false;
    const mine = ++round.current;
    setStatus("busy");
    let reason: string | undefined;
    try {
      reason = await onSubmit(value);
    } catch {
      reason = NOT_SENT;
    }
    if (mine !== round.current) return false;
    if (!reason) {
      setStatus("done");
      return true;
    }
    ready.current = true;
    setStatus("idle");
    setFailure(reason);
    setFailures((before) => before + 1);
    return false;
  };
  /** 重新开始：清掉上次的原因，正在等的那一次不再算数 */
  const reset = () => {
    round.current++;
    ready.current = true;
    setStatus("idle");
    setFailure(undefined);
  };
  return { status, failure, failures, submit, reset };
}
