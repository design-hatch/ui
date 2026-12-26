/** 假装的接口：等一会儿就好。断网时没成功，返回原因，在开发者工具里切到离线就能看到 */
export async function fakeRequest(wait = 800): Promise<string | undefined> {
  await new Promise((resolve) => setTimeout(resolve, wait));
  return navigator.onLine ? undefined : "网络断开了";
}

const STARTED = Date.now();

/** 示例里的现在：打开时是 2026-12-23 的 14:32 或者写明的时间，往后照常走 */
export function sampleNow(opened = "14:32"): string {
  const now = new Date(Date.parse(`2026-12-23T${opened}:00Z`) + Date.now() - STARTED);
  return now.toISOString().slice(0, 16).replace("T", " ");
}
