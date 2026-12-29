import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type ChatMessage,
  chatBlocks,
  type Conversation,
  countAfter,
  filterConversations,
  lastKept,
  previewText,
  sentText,
  sortConversations,
} from "../apps/showcase-desktop/src/layouts/chat.ts";
import { filterMails, type Mail } from "../apps/showcase-desktop/src/layouts/mails.ts";

const say = (id: string, who: string, time: string, rest: Partial<ChatMessage> = {}) => ({
  id,
  who,
  at: `2026-12-23 ${time}`,
  text: `${id} 的内容`,
  ...rest,
});
const shape = (messages: ChatMessage[]) =>
  chatBlocks(messages).map((block) =>
    block.type === "run" ? block.messages.map(({ id }) => id).join("+") : block.type,
  );

test("同一个人连着发的排在一起，隔了 5 分钟以上写一次时间", () => {
  assert.deepEqual(
    shape([
      say("a", "李四", "14:20"),
      say("b", "李四", "14:21"),
      say("c", "王五", "14:25"),
      say("d", "王五", "14:30"),
    ]),
    ["time", "a+b", "c", "time", "d"],
  );
  assert.deepEqual(shape([]), []);
});

test("自己和同名的人不排在一起，系统消息把前后隔开", () => {
  assert.deepEqual(
    shape([
      say("a", "张三", "14:20", { mine: true }),
      say("b", "张三", "14:20"),
      say("c", "周八", "14:20", { system: true }),
      say("d", "张三", "14:20"),
    ]),
    ["time", "a", "b", "system", "d"],
  );
});

const talk = (id: string, messages: ChatMessage[], rest: Partial<Conversation> = {}) => ({
  id,
  name: id,
  messages,
  ...rest,
});

test("列表里的说明：群里别人发的写上是谁", () => {
  const members = ["张三", "李四"];
  assert.equal(previewText(talk("群", [say("a", "李四", "14:20")], { members })), "李四：a 的内容");
  assert.equal(
    previewText(talk("群", [say("a", "张三", "14:20", { mine: true })], { members })),
    "a 的内容",
  );
  assert.equal(previewText(talk("李四", [say("a", "李四", "14:20")])), "a 的内容");
  assert.equal(
    previewText(
      talk("李四", [
        say("a", "李四", "14:20", { text: undefined, file: { name: "表.csv", bytes: 1 } }),
      ]),
    ),
    "[文件] 表.csv",
  );
  assert.equal(previewText(talk("李四", [say("a", "李四", "14:20", { text: "一\n二" })])), "一 二");
  assert.equal(previewText(talk("李四", [])), "还没有消息");
});

test("会话按最近的排，刚发起的在最前；筛选和搜索一起算", () => {
  const list = [
    talk("旧", [say("a", "旧", "09:00")]),
    talk("新", [say("b", "新", "14:00")], { unread: true }),
    talk("群", [say("c", "李四", "12:00")], { members: ["张三", "李四"] }),
    talk("空", []),
  ];
  const names = (some: readonly Conversation[]) => some.map(({ name }) => name);
  assert.deepEqual(names(sortConversations(list)), ["空", "新", "群", "旧"]);
  assert.deepEqual(names(filterConversations(list, "unread")), ["新"]);
  const stay = new Set(list.filter(({ name }) => name === "群").map(({ id }) => id));
  assert.deepEqual(names(filterConversations(list, "unread", "", stay)), ["新", "群"]);
  assert.deepEqual(names(filterConversations(list, "group")), ["群"]);
  assert.deepEqual(names(filterConversations(list, "person", " b ")), ["新"]);
  assert.deepEqual(names(filterConversations(list, "all", "李四")), ["群"]);
});

test("自己发的下面写时间和看没看过，没发出去的不写", () => {
  assert.equal(sentText(say("a", "张三", "14:22", { read: true })), "14:22 已读");
  assert.equal(sentText(say("a", "张三", "14:22")), "14:22 未读");
  assert.equal(sentText(say("a", "张三", "14:22", { state: "failed" })), undefined);
});

test("邮件：新的在前，几个词都要有，能只看未读、有附件的", () => {
  const mail = (id: string, at: string, rest: Partial<Mail> = {}): Mail => ({
    id,
    who: "李四",
    subject: id,
    preview: "",
    to: ["张三"],
    at,
    body: ["场地在街角"],
    ...rest,
  });
  const mails = [
    mail("一", "2026-12-20 10:00", { unread: true }),
    mail("二", "2026-12-23 10:00", { files: [{ name: "Plan.csv", bytes: 1 }] }),
  ];
  const ids = (some: readonly Mail[]) => some.map(({ id }) => id);
  assert.deepEqual(ids(filterMails(mails, "all")), ["二", "一"]);
  assert.deepEqual(ids(filterMails(mails, "unread")), ["一"]);
  assert.deepEqual(ids(filterMails(mails, "unread", "", new Set(["二"]))), ["二", "一"]);
  assert.deepEqual(ids(filterMails(mails, "files", "街角 plan")), ["二"]);
  assert.deepEqual(ids(filterMails(mails, "all", "街角 没有的")), []);
});

test("看到的那一条被删了，退到前面还在的，不把全部消息都算成新的", () => {
  const [a, b, c, d] = ["a", "b", "c", "d"].map((id) => say(id, "李四", "14:20"));
  assert.ok(a && b && c && d);
  assert.equal(countAfter([a, b, c], "b"), 1);
  assert.equal(countAfter([a, b, c], "没有的"), 0);
  assert.equal(countAfter([a, b, c], undefined), 0);
  assert.equal(lastKept([a, b, c], [a, b, c, d], "c"), "c");
  assert.equal(lastKept([a, b, c, d], [a, d], "c"), "a");
  assert.equal(lastKept([a, b], [b], "a"), undefined);
});
