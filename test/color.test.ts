import assert from "node:assert/strict";
import { test } from "node:test";
import { hexToHsv, hsvToHex, parseColor } from "../packages/base-web/src/picker/color.ts";

test("几种写法都认成 #RRGGBB，认不出来是 null", () => {
  for (const text of [
    "#257DE0",
    "257de0",
    " #257de0 ",
    "＃257DE0",
    "37, 125, 224",
    "rgb(37 125 224)",
  ])
    assert.equal(parseColor(text), "#257DE0", text);
  assert.equal(parseColor("#abc"), "#AABBCC");
  for (const text of ["", "#", "#25", "#12345", "#ggg", "300, 0, 0", "蓝色", "#257DE0FF"])
    assert.equal(parseColor(text), null, text);
});

test("换算过去再换回来，颜色不变", () => {
  for (let index = 0; index < 4096; index += 1) {
    const digits = index.toString(16).padStart(3, "0");
    const hex = parseColor(`#${digits[0]}7${digits[1]}c${digits[2]}1`) ?? "";
    assert.equal(hsvToHex(hexToHsv(hex)), hex);
  }
});

test("灰色留着原来的色相，黑色连饱和度也留着", () => {
  const last = { h: 216, s: 80, v: 60 };
  assert.deepEqual(hexToHsv("#808080", last).h, 216);
  assert.deepEqual(hexToHsv("#000000", last), { h: 216, s: 80, v: 0 });
});
