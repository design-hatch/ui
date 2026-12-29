import { useKept } from "./use-kept";

/**
 * 只看未读时刚看过的那几项：还留在原处，换了筛选才收走。不留的话点一下就少一行，
 * 方向键、双击都会落到补上来的下一项
 */
export function useStay() {
  const [ids, setIds] = useKept<ReadonlySet<string>>("stay", new Set<string>());
  return {
    ids,
    add: (id: string) => setIds((now) => (now.has(id) ? now : new Set([...now, id]))),
    clear: () => setIds(new Set()),
  };
}
