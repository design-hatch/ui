import assert from "node:assert/strict";
import { test } from "node:test";
import { type Node, Schema } from "@tiptap/pm/model";
import { EditorState } from "@tiptap/pm/state";
import { tableNodes } from "@tiptap/pm/tables";
import { syncTo } from "../apps/showcase-desktop/src/layouts/document-sync.ts";

const schema = new Schema({
  nodes: {
    doc: { content: "block+" },
    paragraph: { group: "block", content: "text*" },
    heading: { group: "block", content: "text*" },
    text: {},
    ...tableNodes({ tableGroup: "block", cellContent: "block+", cellAttributes: {} }),
  },
  marks: { bold: {} },
});
const line = (text: string, type = "paragraph") =>
  schema.node(type, null, text ? schema.text(text) : undefined);
const table = (...rows: string[][]) =>
  schema.node(
    "table",
    null,
    rows.map((row) =>
      schema.node(
        "table_row",
        null,
        row.map((text) => schema.node("table_cell", null, line(text))),
      ),
    ),
  );
const doc = (...content: Node[]) => schema.node("doc", null, content);

const ROWS = [
  ["甲", "乙", "丙"],
  ["丁", "戊", "己"],
];
const without = (column: number) =>
  table(...ROWS.map((row) => row.filter((_, at) => at !== column)));
const CASES: Record<string, [Node, Node]> = {
  打字: [doc(line("项目计划")), doc(line("项目的计划"))],
  重复的字: [doc(line("啊啊啊")), doc(line("啊啊"))],
  改成标题: [doc(line("一"), line("二")), doc(line("一", "heading"), line("二"))],
  删第一列: [doc(line("上"), table(...ROWS)), doc(line("上"), without(0))],
  删中间一列: [doc(table(...ROWS)), doc(without(1))],
  加一行: [doc(table(...ROWS)), doc(table(ROWS[0]!, ["", "", ""], ROWS[1]!))],
  加一列: [doc(table(...ROWS)), doc(table(...ROWS.map((row) => ["", ...row])))],
  表格换成一段: [doc(table(...ROWS)), doc(line("没有了"))],
};

test("另一栏换过来的和原来那一栏一模一样，来回都是", () => {
  for (const [name, [a, b]] of Object.entries(CASES))
    for (const [from, to] of [
      [a, b],
      [b, a],
    ] as const) {
      const change = syncTo(EditorState.create({ doc: from }), to);
      assert.ok(change, name);
      assert.ok(change.doc.eq(to), name);
      change.doc.check();
    }
});

test("没有不一样的就不动", () => {
  const same = doc(line("一样"));
  assert.equal(syncTo(EditorState.create({ doc: same }), same), undefined);
});
