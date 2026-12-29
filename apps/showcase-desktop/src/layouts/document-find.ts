import { closeHistory } from "@tiptap/pm/history";
import type { Node } from "@tiptap/pm/model";
import { type EditorState, Plugin, PluginKey, type Transaction } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

// 在正文里找字和替换。找到的只在画面上标出来，不写进正文

export type Match = { from: number; to: number };

/** 一段字里在哪几处，不分大小写，前后不重叠 */
export function findInText(text: string, query: string): Match[] {
  if (!query) return [];
  const pattern = new RegExp(query.replace(/[.*+?^${}()|[\]\\/-]/g, "\\$&"), "gi");
  return [...text.matchAll(pattern)].map(({ index }) => ({
    from: index,
    to: index + query.length,
  }));
}

/** 整篇里的。跨段的不算；加粗、链接分开的几截连起来找 */
export function findInDocument(doc: Node, query: string): Match[] {
  const matches: Match[] = [];
  if (!query) return matches;
  doc.descendants((node, position) => {
    if (!node.isTextblock) return true;
    // 图片这类占一个位置，用一个打不出来的字代替，后面的位置才对得上
    const text = node.textBetween(0, node.content.size, undefined, "\ufffc");
    const start = position + 1;
    for (const { from, to } of findInText(text, query))
      matches.push({ from: start + from, to: start + to });
    return false;
  });
  return matches;
}

/** 从 position 往后的第一处，后面没有就回到第一处 */
export const matchFrom = (matches: readonly Match[], position: number) =>
  Math.max(
    0,
    matches.findIndex(({ from }) => from >= position),
  );

export type Finding = {
  query: string;
  matches: readonly Match[];
  /** 现在停在第几处，从 0 起。没找到时也是 0 */
  current: number;
};
const NOTHING: Finding = { query: "", matches: [], current: 0 };

type Step = { query?: string; current?: number; from?: number };
const key = new PluginKey<Finding>("find");

/** 装进编辑器：记着找什么、停在第几处，把它们标出来。正文改了跟着重新找 */
export const findPlugin = () =>
  new Plugin<Finding>({
    key,
    state: {
      init: () => NOTHING,
      apply(tr, last) {
        const step = tr.getMeta(key) as Step | undefined;
        if (!step && !tr.docChanged) return last;
        const query = step?.query ?? last.query;
        if (!query) return NOTHING;
        const matches =
          tr.docChanged || query !== last.query ? findInDocument(tr.doc, query) : last.matches;
        const before = last.matches[last.current]?.from;
        // 改了别处，还停在原来那一处
        const from = step?.from ?? (before === undefined ? 0 : tr.mapping.map(before));
        return { query, matches, current: step?.current ?? matchFrom(matches, from) };
      },
    },
    props: {
      decorations(state) {
        const { matches, current } = findingOf(state);
        if (matches.length === 0) return null;
        return DecorationSet.create(
          state.doc,
          matches.map(({ from, to }, index) =>
            Decoration.inline(from, to, {
              "data-match": index === current ? "current" : "",
            }),
          ),
        );
      },
    },
  });

export const findingOf = (state: EditorState): Finding => key.getState(state) ?? NOTHING;

type Dispatch = (tr: Transaction) => void;

/** 换要找的字，从光标往后的第一处开始。空着就是不找了 */
export const setQuery = ({ tr, selection }: EditorState, dispatch: Dispatch, query: string) =>
  dispatch(tr.setMeta(key, { query, from: selection.from } satisfies Step));

/** 去下一处、上一处，到头了从另一头接着 */
export function stepMatch(state: EditorState, dispatch: Dispatch, by: 1 | -1) {
  const { matches, current } = findingOf(state);
  if (matches.length === 0) return;
  const next = (current + by + matches.length) % matches.length;
  dispatch(state.tr.setMeta(key, { current: next } satisfies Step));
}

/** 换掉停着的这一处，再停到后面一处。换上去的字里又有要找的，也不会原地打转 */
export function replaceMatch(state: EditorState, dispatch: Dispatch, text: string) {
  const { matches, current } = findingOf(state);
  const match = matches[current];
  if (!match) return;
  const tr = closeHistory(state.tr);
  dispatch(put(tr, match, text).setMeta(key, { from: match.from + text.length } satisfies Step));
}

/** 全部换掉，算一步，撤销一次就都回来。返回换了几处 */
export function replaceAll(state: EditorState, dispatch: Dispatch, text: string): number {
  const { matches } = findingOf(state);
  if (matches.length === 0) return 0;
  const tr = closeHistory(state.tr);
  // 从后往前换，前面的位置才不会变
  for (const match of matches.toReversed()) put(tr, match, text);
  dispatch(tr);
  return matches.length;
}

/** 换上去的字和原来的一样粗细、一样有链接 */
const put = (tr: Transaction, { from, to }: Match, text: string) =>
  text ? tr.insertText(text, from, to) : tr.delete(from, to);
