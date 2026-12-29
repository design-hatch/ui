import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createDocuments,
  type StoredDocument,
} from "../apps/showcase-desktop/src/layouts/document-store.ts";
import {
  countWords,
  type DocumentContent,
  isBlank,
  outlineOf,
} from "../apps/showcase-desktop/src/layouts/document-text.ts";
import {
  closeTab,
  joinPanes,
  openIn,
  type Panes,
  splitPane,
} from "../apps/showcase-desktop/src/layouts/editor-panes.ts";

const paragraph = (text: string): DocumentContent => ({
  type: "paragraph",
  content: [{ type: "text", text }],
});
const heading = (level: number, text: string): DocumentContent => ({
  type: "heading",
  attrs: { level },
  content: text ? [{ type: "text", text }] : [],
});
const doc = (...content: DocumentContent[]): DocumentContent => ({ type: "doc", content });

test("字数：标点算，空格和换行不算，表情算一个", () => {
  assert.equal(countWords(doc(paragraph("你好， world"), paragraph("👍"))), 9);
  assert.equal(countWords(doc()), 0);
});

test("大纲：空着的标题不列，但还占一个号", () => {
  const outline = outlineOf(doc(heading(1, "计划"), heading(2, ""), heading(2, " 场地 ")));
  assert.deepEqual(outline, [
    { index: 0, level: 1, text: "计划" },
    { index: 2, level: 2, text: "场地" },
  ]);
});

test("空的：没有字也没有图", () => {
  assert.equal(isBlank(doc(heading(1, ""), paragraph(" "))), true);
  assert.equal(isBlank(doc({ type: "image", attrs: { src: "a.png" } })), false);
});

const one: Panes = { list: [{ key: 1, tabs: ["a", "b", "c"], current: "b" }], active: 0 };

test("标签：新开的排在正在看的后面，关掉以后看右边的，没有就看左边的", () => {
  assert.deepEqual(openIn(one, "d").list[0], { key: 1, tabs: ["a", "b", "d", "c"], current: "d" });
  assert.deepEqual(openIn(one, "c").list[0]?.tabs, ["a", "b", "c"]);
  assert.equal(closeTab(one, 0, "b").list[0]?.current, "c");
  assert.equal(closeTab(closeTab(one, 0, "c"), 0, "b").list[0]?.current, "a");
  assert.equal(closeTab(one, 0, "a").list[0]?.current, "b");
  // 已经关过了
  assert.equal(closeTab(one, 0, "x"), one);
});

test("分屏：两边开着一样的，关光一栏就合并，只在它里面开着的不会丢", () => {
  const two = splitPane(one, "c", "right");
  assert.deepEqual(
    two.list.map(({ current }) => current),
    ["b", "c"],
  );
  assert.equal(two.active, 1);
  assert.equal(splitPane(one, "c", "left").list[0]?.current, "c");
  assert.equal(new Set(two.list.map(({ key }) => key)).size, 2);
  // 已经两栏了
  assert.equal(splitPane(two, "a", "left"), two);
  const more = openIn(two, "d");
  assert.deepEqual(joinPanes(more, 1).list, [{ key: 1, tabs: ["a", "b", "c", "d"], current: "b" }]);
  const left = ["a", "b", "c"].reduce((panes, id) => closeTab(panes, 1, id), two);
  assert.deepEqual(left, one);
});

const file: StoredDocument = {
  id: "a",
  name: "计划",
  kind: "text",
  content: doc(paragraph("一")),
  state: "saved",
  savedAt: "14:26",
};
const later = () => new Promise((resolve) => setTimeout(resolve, 5));
/** 一次次手动放行的接口 */
function slow() {
  const waiting: ((reason?: string) => void)[] = [];
  const saved: StoredDocument[] = [];
  return {
    saved,
    answer: async (reason?: string) => {
      waiting.shift()?.(reason);
      await later();
    },
    save: (document: StoredDocument) => {
      saved.push(document);
      return new Promise<string | undefined>((resolve) => waiting.push(resolve));
    },
  };
}
const open = (api: ReturnType<typeof slow>, files: StoredDocument[] = [file]) =>
  createDocuments(files, { save: api.save, now: () => "14:30", pause: 0 });

test("停下来就自动保存，存的时候又改了的再存一次", async () => {
  const api = slow();
  const documents = open(api);
  documents.edit("a", doc(paragraph("二")));
  documents.edit("a", doc(paragraph("三")));
  assert.equal(documents.find("a")?.state, "saving");
  await later();
  assert.equal(api.saved.length, 1);
  documents.edit("a", doc(paragraph("四")));
  await api.answer();
  assert.equal(documents.find("a")?.state, "saving");
  await api.answer();
  assert.equal(api.saved.length, 2);
  assert.deepEqual(api.saved[1]?.content, doc(paragraph("四")));
  assert.equal(documents.find("a")?.state, "saved");
  assert.equal(documents.find("a")?.savedAt, "14:30");
});

test("没保存上：写明原因，重试好了才算保存，不保存就回到存好的那一份", async () => {
  const api = slow();
  const documents = open(api);
  documents.edit("a", doc(paragraph("二")));
  await later();
  await api.answer("磁盘满了");
  assert.equal(documents.find("a")?.state, "failed");
  assert.equal(documents.find("a")?.reason, "磁盘满了");
  assert.equal(documents.find("a")?.savedAt, "14:26");
  const again = documents.retry("a");
  assert.equal(documents.find("a")?.state, "saving");
  await api.answer("网络断开了");
  assert.equal(await again, "网络断开了");
  documents.discard("a");
  assert.equal(documents.find("a")?.state, "saved");
  assert.deepEqual(documents.find("a")?.content, file.content);
});

test("打开时就没保存上的，重试会真的去存", async () => {
  const api = slow();
  const documents = open(api, [{ ...file, state: "failed", reason: "磁盘满了" }]);
  const again = documents.retry("a");
  await later();
  assert.equal(api.saved.length, 1);
  await api.answer();
  assert.equal(await again, undefined);
  assert.equal(documents.find("a")?.state, "saved");
});

test("正在保存时选了不保存，等它存完再把原来的存回去", async () => {
  const api = slow();
  const documents = open(api);
  documents.edit("a", doc(paragraph("二")));
  await later();
  documents.discard("a");
  await api.answer();
  await api.answer();
  assert.deepEqual(api.saved[1]?.content, file.content);
  assert.deepEqual(documents.find("a")?.content, file.content);
  assert.equal(documents.find("a")?.state, "saved");
});

test("要关窗口了：先等存完，剩下没存上的和写过字没起名的", async () => {
  const api = slow();
  const documents = open(api, [file, { ...file, id: "b", state: "failed", reason: "磁盘满了" }]);
  documents.edit("a", doc(paragraph("二")));
  const blank = documents.add(doc());
  const written = documents.add(doc());
  documents.edit(written, doc(paragraph("三")));
  const all = documents.get().map(({ id }) => id);
  assert.equal(all.some(documents.isSaving), true);
  const settled = documents.settle(all);
  await later();
  // 没存上的不自己重试，还没起名的没有地方可存
  assert.deepEqual(
    api.saved.map(({ id }) => id),
    ["a"],
  );
  await api.answer();
  await settled;
  assert.equal(all.some(documents.isSaving), false);
  assert.deepEqual(
    documents.unsaved(all).map(({ id }) => id),
    ["b", written],
  );
  assert.deepEqual(documents.unsaved(["a", blank]), []);
});

test("新建的没起名不自动保存，起了名才存；没存上名字也不留", async () => {
  const api = slow();
  const documents = open(api);
  const id = documents.add(doc());
  documents.edit(id, doc(paragraph("二")));
  await later();
  assert.equal(api.saved.length, 0);
  const first = documents.name(id, "清单");
  await later();
  await api.answer("网络断开了");
  assert.equal(await first, "网络断开了");
  assert.equal(documents.find(id)?.name, "未命名");
  assert.equal(documents.find(id)?.state, "unnamed");
  const second = documents.name(id, "清单");
  await later();
  await api.answer();
  assert.equal(await second, undefined);
  assert.equal(documents.find(id)?.state, "saved");
  const other = documents.add(doc());
  documents.discard(other);
  assert.equal(documents.find(other), undefined);
});
