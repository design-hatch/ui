/**
 * 放不下、被截断时才有的系统提示：几百行里不必每行都包一个文字提示。
 * 写在外面一层的 onPointerEnter 上，看的是里面第一个元素截没截断
 */
export const showWhole = (name: string) => (event: { currentTarget: HTMLElement }) => {
  const head = event.currentTarget.firstElementChild;
  event.currentTarget.title = head && head.scrollWidth > head.clientWidth ? name : "";
};
