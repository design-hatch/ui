import { useState } from "react";

export type RetryStatus = "idle" | "loading" | "failed";

/** 重试按钮上的字，和 useRetry 的 status 对应 */
export const RETRY: Record<RetryStatus, string> = {
  idle: "重试",
  loading: "正在重试",
  failed: "没成功，点这里重试",
};

/** 重新加载，结果写在按钮上。run 返回 false 是没成功；成功以后由使用方换掉这一页 */
export function useRetry(run: () => Promise<boolean>) {
  const [status, setStatus] = useState<RetryStatus>("idle");
  const retry = async () => {
    setStatus("loading");
    const done = await run();
    setStatus(done ? "idle" : "failed");
    return done;
  };
  return { status, retry };
}
