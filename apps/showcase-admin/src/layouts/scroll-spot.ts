/** 粘在顶上的表头有多高，卡片没有 */
const headOf = (scroller: Element) => scroller.querySelector("thead")?.offsetHeight ?? 0;

/** 滚动区里最上面露出来的是哪一条，每一条写着 data-content。没滚过时没有 */
export function firstSeen(scroller: Element): string | undefined {
  if (scroller.scrollTop === 0) return undefined;
  const top = scroller.getBoundingClientRect().top + headOf(scroller);
  return [...scroller.querySelectorAll<HTMLElement>("[data-content]")].find(
    (item) => item.getBoundingClientRect().bottom > top,
  )?.dataset["content"];
}

/** 把这一条滚到最上面 */
export function scrollToItem(scroller: Element | null | undefined, id: string) {
  const item = scroller?.querySelector(`[data-content="${id}"]`)?.closest("tr, li");
  if (!scroller || !item) return;
  scroller.scrollTop +=
    item.getBoundingClientRect().top - scroller.getBoundingClientRect().top - headOf(scroller);
}
