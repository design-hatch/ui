/** 网址里写的选项，例如 ?scheme=dark&platform=windows&inactive=1。不认识的值当作没写 */
export const fromUrl = <T extends string>(key: string, options: readonly { value: T }[]) => {
  const text = new URLSearchParams(location.search).get(key);
  return options.find(({ value }) => value === text)?.value;
};

/** 自己点了开关以后，网址里写的就不算数了，刷新时也不再听它的 */
export function dropFromUrl(key: string) {
  const url = new URL(location.href);
  if (!url.searchParams.has(key)) return;
  url.searchParams.delete(key);
  history.replaceState(history.state, "", url);
}
