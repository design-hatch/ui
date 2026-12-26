// 看板上的卡片怎么排，不碰界面，测试直接加载这个文件。
// 一批卡片只有一个数组，同一列的先后就是它们在数组里的先后

type Placed = { id: string; stage: string };

/** 放在哪里：哪一列，在谁的前面或者后面。都没写是这一列的最后 */
export type Spot = { stage: string; before?: string; after?: string };

export const inStage = <Task extends Placed>(tasks: readonly Task[], stage: string) =>
  tasks.filter((task) => task.stage === stage);

/** 待在哪一列，这一列当时的先后。拖走没存上时照它放回去 */
export type Place = { stage: string; order: readonly string[] };

export function placeOf(tasks: readonly Placed[], id: string): Place | undefined {
  const stage = tasks.find((one) => one.id === id)?.stage;
  return stage === undefined
    ? undefined
    : { stage, order: inStage(tasks, stage).map((one) => one.id) };
}

/** 挪到 spot。旁边那张已经不在这一列了，就看另一边的，都不在就放最后 */
export function place<Task extends Placed>(tasks: readonly Task[], id: string, spot: Spot): Task[] {
  const task = tasks.find((one) => one.id === id);
  if (!task) return [...tasks];
  const rest = tasks.filter((one) => one.id !== id);
  const find = (near: string | undefined) =>
    rest.findIndex((one) => one.id === near && one.stage === spot.stage);
  const before = find(spot.before);
  const after = find(spot.after);
  const index = before >= 0 ? before : after >= 0 ? after + 1 : rest.length;
  return [...rest.slice(0, index), { ...task, stage: spot.stage }, ...rest.slice(index)];
}

/** 放回原来的地方。旁边那张也可能拖走了，就挨着原来离它最近、现在还在这一列的那张 */
export function putBack<Task extends Placed>(
  tasks: readonly Task[],
  id: string,
  { stage, order }: Place,
): Task[] {
  const here = new Set(inStage(tasks, stage).map((one) => one.id));
  const at = order.indexOf(id);
  return place(tasks, id, {
    stage,
    before: order.slice(at + 1).find((one) => here.has(one)),
    after: order.slice(0, at).findLast((one) => here.has(one)),
  });
}

/** 在看得见的几张里往上、往下挪一格，到头了没有。筛选着的时候，看不见的不算 */
export function nudge(shown: readonly Placed[], id: string, step: -1 | 1): Spot | undefined {
  const stage = shown.find((one) => one.id === id)?.stage;
  if (stage === undefined) return undefined;
  const own = inStage(shown, stage);
  const near = own[own.findIndex((one) => one.id === id) + step];
  return near && (step < 0 ? { stage, before: near.id } : { stage, after: near.id });
}

/** 光标在这一列的 y 处，放下去是哪里：过了一张的一半，就排到它后面。cards 不算正拖着的那张 */
export function spotAt(
  stage: string,
  cards: readonly { id: string; top: number; height: number }[],
  y: number,
): Spot {
  const next = cards.find(({ top, height }) => y < top + height / 2);
  return next ? { stage, before: next.id } : { stage, after: cards.at(-1)?.id };
}

/** 放到 spot 以后，看得见的先后有没有变 */
export function isMove(shown: readonly Placed[], id: string, spot: Spot): boolean {
  if (shown.find((one) => one.id === id)?.stage !== spot.stage) return true;
  const order = (tasks: readonly Placed[]) => inStage(tasks, spot.stage).map((one) => one.id);
  return order(place(shown, id, spot)).join() !== order(shown).join();
}

/** 新的一张编几号：最大的加一，前面的字母照旧 */
export function nextId(tasks: readonly { id: string }[]): string {
  const numbers = tasks.map(({ id }) => Number(/\d+$/.exec(id)?.[0] ?? 0));
  const prefix = tasks[0]?.id.replace(/\d+$/, "") ?? "T-";
  return `${prefix}${Math.max(0, ...numbers) + 1}`;
}
