import { useState } from "react";

/** 提交类的回调都这样返回：没成功就返回原因，写给用户看；成功什么都不返回 */
export type Outcome = Promise<string | undefined>;

/** 做一次，拿到没成功的原因。请求库多半用抛错表示失败，那时说不出原因，用 fallback */
export async function attempt(run: () => Outcome, fallback: string): Outcome {
  try {
    return await run();
  } catch {
    return fallback;
  }
}

/** 正在提交和没成功的原因。成功以后由外面离开这一页，busy 不会自己变回来 */
export function useAttempt(initial: { busy?: boolean; failure?: string } = {}) {
  const [busy, setBusy] = useState(initial.busy ?? false);
  const [failure, setFailure] = useState(initial.failure);
  return {
    busy,
    failure,
    /** 改了内容就调用，让上一次的原因消失 */
    clear: () => setFailure(undefined),
    /** 别的操作没成功，例如没发出验证码，原因也写在同一个地方 */
    fail: (reason: string | undefined) => setFailure(reason),
    submit: async (run: () => Outcome, fallback: string) => {
      setBusy(true);
      setFailure(undefined);
      const reason = await attempt(run, fallback);
      if (reason === undefined) return;
      setFailure(reason);
      setBusy(false);
    },
  };
}
