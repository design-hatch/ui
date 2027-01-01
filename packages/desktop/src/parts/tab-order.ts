export type TabBox = {
  /** 离这一条的最左边多远，单位像素 */
  left: number;
  width: number;
};

// 拖动文档标签换位置时怎么算，不依赖界面，测试直接加载这个文件

/** 把第 from 个挪到第 to 个的位置，超出两头时停在头上 */
export function moveTab<Item>(items: readonly Item[], from: number, to: number): Item[] {
  const next = [...items];
  const [moved] = next.splice(from, 1);
  if (moved === undefined) return next;
  next.splice(Math.min(Math.max(to, 0), next.length), 0, moved);
  return next;
}

/**
 * 第 from 个被拖出去 by 这么远时：画在离原处多远的地方，现在放手排第几。
 * 不会拖出这一条的两头；拖着的边过了旁边那个的一半就换位置
 */
export function dragTab(boxes: readonly TabBox[], from: number, by: number) {
  const own = boxes[from];
  const first = boxes[0];
  const last = boxes.at(-1);
  if (!own || !first || !last) return { shift: 0, to: from };
  const shift = Math.min(
    Math.max(by, first.left - own.left),
    last.left + last.width - own.width - own.left,
  );
  const left = own.left + shift;
  const right = left + own.width;
  let to = from;
  boxes.forEach((box, index) => {
    const middle = box.left + box.width / 2;
    if (index < from && left < middle) to = Math.min(to, index);
    if (index > from && right > middle) to = Math.max(to, index);
  });
  return { shift, to };
}

/** 第 from 个正拖到第 to 个，第 index 个要让开多远。step 是拖着的那个的宽加上间隔 */
export function giveWay(index: number, from: number, to: number, step: number): number {
  if (index > from && index <= to) return -step;
  if (index < from && index >= to) return step;
  return 0;
}

/** 关掉 closing 以后该显示哪一个：关的是当前的，换到右边补上来的，没有就左边的；不是就不变 */
export function nextTab(values: readonly string[], current: string, closing: string) {
  if (closing !== current) return current;
  const index = values.indexOf(closing);
  return values[index + 1] ?? values[index - 1];
}

/** 从当前的往后或往前换一个，到头了从另一头接着来 */
export function cycleTab(values: readonly string[], current: string, by: 1 | -1) {
  if (values.length === 0) return undefined;
  const index = values.indexOf(current);
  if (index < 0) return values[by === 1 ? 0 : values.length - 1];
  return values[(index + by + values.length) % values.length];
}
