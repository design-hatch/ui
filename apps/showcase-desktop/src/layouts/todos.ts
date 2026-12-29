export type Todo = { id: string; text: string; done: boolean };

const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];

/** 2026-12-23 14:30 写成 12月23日 周三 */
export function dateText(time: string): string {
  const [year = 0, month = 1, day = 1] = time.slice(0, 10).split("-").map(Number);
  return `${month}月${day}日 周${WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()]}`;
}

/** 标题下面那句：还剩几件 */
export function leftText(todos: readonly Todo[]): string {
  const left = todos.filter(({ done }) => !done).length;
  if (left) return `还有 ${left} 件事`;
  return todos.length ? "都做完了" : "还没有安排";
}

/** 新加的排在没做的最后，做完的上面 */
export function addTodo(todos: readonly Todo[], todo: Todo): readonly Todo[] {
  const at = todos.findLastIndex(({ done }) => !done) + 1;
  return [...todos.slice(0, at), todo, ...todos.slice(at)];
}
