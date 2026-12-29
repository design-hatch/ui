import type { Node } from "@tiptap/pm/model";
import type { EditorState, Transaction } from "@tiptap/pm/state";
import { ReplaceStep } from "@tiptap/pm/transform";

/**
 * 把正文换成 next，只换不一样的那一截，光标和撤销才不会乱。一样时返回 undefined。
 * 换完要和 next 一模一样：tr.replace 会自己凑合适，表格里会多出空格子，所以直接用 ReplaceStep
 */
export function syncTo(state: EditorState, next: Node): Transaction | undefined {
  const start = state.doc.content.findDiffStart(next.content);
  const end = state.doc.content.findDiffEnd(next.content);
  if (start === null || !end) return;
  const overlap = Math.max(0, start - Math.min(end.a, end.b));
  return state.tr.step(new ReplaceStep(start, end.a + overlap, next.slice(start, end.b + overlap)));
}
