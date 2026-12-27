/** 假装的接口：等一会儿就好。断网时没成功，返回原因，在开发者工具里切到离线就能看到 */
export async function fakeRequest(wait = 800): Promise<string | undefined> {
  await new Promise((resolve) => setTimeout(resolve, wait));
  return navigator.onLine ? undefined : "网络断开了";
}
