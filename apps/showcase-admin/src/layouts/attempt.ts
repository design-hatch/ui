/** 等接口的样子，单位毫秒 */
export const wait = (milliseconds: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

/** 交给接口去做。没做成时返回原因，例如“名称重复了”，也可以直接抛出错误 */
export type Request<Args extends unknown[] = []> = (...args: Args) => Promise<string | void>;

/** 等它做完。做成了返回 undefined，没做成返回能写给人看的原因，抛出的错误也接住 */
export async function attempt(run: () => Promise<string | void>): Promise<string | undefined> {
  try {
    return (await run()) || undefined;
  } catch {
    return "没有成功，请检查网络后重试";
  }
}
