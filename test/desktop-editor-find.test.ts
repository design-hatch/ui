import assert from "node:assert/strict";
import { test } from "node:test";
import { history, undo } from "@tiptap/pm/history";
import { Schema } from "@tiptap/pm/model";
import { EditorState } from "@tiptap/pm/state";
import {
  findInText,
  findPlugin,
  findingOf,
  replaceAll,
  replaceMatch,
  setQuery,
  stepMatch,
} from "../apps/showcase-desktop/src/layouts/document-find.ts";

const schema = new Schema({
  nodes: {
    doc: { content: "paragraph+" },
    paragraph: { content: "(text | image)*" },
    text: {},
    image: { inline: true },
  },
  marks: { bold: {} },
});
const paragraph = (...content: Parameters<typeof schema.node>[2][]) =>
  schema.node("paragraph", null, content.flat() as never);
const bold = (text: string) => schema.text(text, [schema.mark("bold")]);

/** 一份打开的文档，做一步换一次状态 */
function open(...paragraphs: ReturnType<typeof paragraph>[]) {
  let state = EditorState.create({
    doc: schema.node("doc", null, paragraphs),
    plugins: [history(), findPlugin()],
  });
  const dispatch = (tr: EditorState["tr"]) => {
    state = state.apply(tr);
  };
  return {
    dispatch,
    now: () => state,
    text: () => state.doc.textBetween(0, state.doc.content.size, "\n"),
    found: () => {
      const { matches, current } = findingOf(state);
      return `${matches.length ? current + 1 : 0}/${matches.length}`;
    },
  };
}

test("在一段字里找：不分大小写，不重叠，符号按原样找", () => {
  assert.deepEqual(findInText("Aa aa", "aa"), [
    { from: 0, to: 2 },
    { from: 3, to: 5 },
  ]);
  assert.equal(findInText("aaa", "aa").length, 1);
  assert.equal(findInText("1.5 元 (含税) a+b", "(含税)").length, 1);
  assert.equal(findInText("1x5", "1.5").length, 0);
  assert.equal(findInText("报名", "").length, 0);
});

test("整篇里找：加粗分开的连起来找，图片占一个位置，跨段的不算", () => {
  const page = open(
    paragraph(schema.text("开放报"), bold("名")),
    paragraph(schema.node("image"), schema.text("报名")),
    paragraph(schema.text("报")),
    paragraph(schema.text("名")),
  );
  setQuery(page.now(), page.dispatch, "报名");
  assert.equal(page.found(), "1/2");
  const { matches } = findingOf(page.now());
  assert.deepEqual(
    matches.map(({ from, to }) => page.now().doc.textBetween(from, to)),
    ["报名", "报名"],
  );
});

test("上一处、下一处到头了从另一头接着", () => {
  const page = open(paragraph(schema.text("a b a b a")));
  setQuery(page.now(), page.dispatch, "a");
  stepMatch(page.now(), page.dispatch, -1);
  assert.equal(page.found(), "3/3");
  stepMatch(page.now(), page.dispatch, 1);
  assert.equal(page.found(), "1/3");
});

test("改了前面的字，还停在原来那一处", () => {
  const page = open(paragraph(schema.text("a b a b a")));
  setQuery(page.now(), page.dispatch, "a");
  stepMatch(page.now(), page.dispatch, 1);
  page.dispatch(page.now().tr.insertText("a ", 1));
  assert.equal(page.found(), "3/4");
});

test("一处处替换：换上去的字里又有要找的，也往后走", () => {
  const page = open(paragraph(schema.text("报名，报名")));
  setQuery(page.now(), page.dispatch, "报名");
  replaceMatch(page.now(), page.dispatch, "报名表");
  assert.equal(page.text(), "报名表，报名");
  assert.equal(page.found(), "2/2");
});

test("全部替换：粗细不变，撤销一次都回来", () => {
  const page = open(paragraph(schema.text("报名 "), bold("报名")), paragraph(schema.text("报名")));
  setQuery(page.now(), page.dispatch, "报名");
  assert.equal(replaceAll(page.now(), page.dispatch, "登记"), 3);
  assert.equal(page.text(), "登记 登记\n登记");
  assert.equal(page.now().doc.firstChild?.lastChild?.marks.length, 1);
  assert.equal(page.found(), "0/0");
  undo(page.now(), page.dispatch);
  assert.equal(page.text(), "报名 报名\n报名");
  assert.equal(page.found().endsWith("/3"), true);
  assert.equal(replaceAll(page.now(), page.dispatch, ""), 3);
  assert.equal(page.text(), " \n");
});
