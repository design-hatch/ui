import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type PreferenceCategory,
  searchPreferences,
  takenBefore,
} from "../apps/showcase-desktop/src/layouts/preferences.ts";

const icon = () => null;
const CATEGORIES: PreferenceCategory[] = [
  {
    key: "notify",
    label: "通知",
    icon,
    sections: [{ settings: [{ key: "quiet", type: "switch", title: "免打扰" }] }],
  },
  {
    key: "account",
    label: "账号",
    icon,
    sections: [
      {
        title: "提醒",
        settings: [
          { key: "mail", type: "switch", title: "邮件通知", description: "发到 Mail" },
          { key: "name", type: "value", title: "姓名", text: "张三" },
        ],
      },
    ],
  },
];
const found = (query: string) =>
  searchPreferences(CATEGORIES, query).map(({ label, settings }) => [
    label,
    ...settings.map(({ key }) => key),
  ]);

test("搜设置：标题、说明、组和分类的名称都算，按分类排", () => {
  assert.deepEqual(found("通知"), [
    ["通知", "quiet"],
    ["账号", "mail"],
  ]);
  assert.deepEqual(found("提醒 mail"), [["账号", "mail"]]);
  assert.deepEqual(found("  "), []);
  assert.deepEqual(found("没有的"), []);
});

test("快捷键重复时，后面的标成冲突，没设的不算", () => {
  const uses = [
    { key: "a", label: "快速输入", shortcut: "mod+shift+k" },
    { key: "b", label: "新建文件夹", shortcut: "mod+shift+k" },
    { key: "c", label: "甲", shortcut: undefined },
    { key: "d", label: "乙", shortcut: undefined },
  ];
  assert.equal(takenBefore(uses, "a"), undefined);
  assert.equal(takenBefore(uses, "b"), "快速输入");
  assert.equal(takenBefore(uses, "d"), undefined);
});
