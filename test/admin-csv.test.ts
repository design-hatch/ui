import assert from "node:assert/strict";
import { test } from "node:test";
import { parseCsv, toCsv } from "../apps/showcase-admin/src/layouts/csv.ts";

test("开头有 BOM，每行用 CRLF 结束", () => {
  assert.equal(toCsv([["姓名", "邮箱"]]), "\uFEFF姓名,邮箱\r\n");
});

test("逗号、引号和换行包在引号里", () => {
  assert.equal(
    toCsv([["一,二", '说“好”和"行"', "两\n行"]]).slice(1),
    '"一,二","说“好”和""行""","两\n行"\r\n',
  );
});

test("会被当成公式的前面加单引号，自己算的数字不加", () => {
  assert.equal(
    toCsv([["=1+1", "+86", "-x", "@a", "a=b", -5, null, undefined]]).slice(1),
    "'=1+1,'+86,'-x,'@a,a=b,-5,,\r\n",
  );
});

test("写出去再读回来是一样的", () => {
  const rows = [
    ["姓名", "备注"],
    ["=张三", '一,二"三"\n四'],
    ["", "'"],
  ];
  assert.deepEqual(parseCsv(toCsv(rows)), rows);
});

test("读别的软件写的：没有 BOM、LF 换行、最后一行没有换行", () => {
  assert.deepEqual(parseCsv("a,b\n1,\n\n2,3"), [["a", "b"], ["1", ""], [""], ["2", "3"]]);
  assert.deepEqual(parseCsv(""), []);
});
