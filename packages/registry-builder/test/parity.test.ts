import assert from "node:assert/strict";
import { test } from "node:test";
import { loadLibraries } from "../src/libraries.ts";
import {
  type Exception,
  parityProblems,
  type Props,
  readSides,
  type Shape,
} from "../src/parity.ts";

/** 带 ? 的是可选，带 ~ 的来自 react-native */
const props = (...names: string[]): Props =>
  new Map(
    names.map((name) => [
      name.replace(/[?~]/g, ""),
      { optional: name.endsWith("?"), own: !name.startsWith("~") },
    ]),
  );

const check = (soft: Shape, dense: Shape, exceptions: readonly Exception[] = []) =>
  parityProblems(
    [
      { name: "mobile-dense", table: new Map([["Button", dense]]) },
      { name: "mobile-soft", table: new Map([["Button", soft]]) },
    ],
    exceptions,
  );

const button = (...names: string[]): Shape => ({ props: props(...names) });

function reports(found: string[], about: RegExp) {
  assert.equal(found.length, 1, JSON.stringify(found, null, 2));
  assert.match(found[0] as string, about);
  assert.match(found[0] as string, /；/, "要写清怎么改");
}

test("参数和部位都一致时不报", () => {
  const shape = { props: props("label", "tight?", "classNames?"), parts: props("box?") };
  assert.deepEqual(check(shape, shape), []);
});

test("多一个、少一个参数都查得出，写明哪套有哪套没有", () => {
  reports(
    check(button("label", "tight?"), button("label")),
    /^Button 的参数 tight：mobile-soft 有，mobile-dense 没有；/,
  );
  reports(
    check(button("label"), button("label", "tight?")),
    /^Button 的参数 tight：mobile-dense 有，mobile-soft 没有；/,
  );
});

test("可选性不同查得出", () => {
  reports(
    check(button("label"), button("label?")),
    /^Button 的参数 label：mobile-soft 必填，mobile-dense 可选；/,
  );
});

test("classNames 的部位不同查得出；整个 classNames 缺了只报参数", () => {
  const shape = (...parts: string[]) => ({
    props: props("classNames?"),
    parts: props(...parts),
  });
  reports(
    check(shape("box?", "shape?"), shape("box?")),
    /^Button 的部位 shape（classNames）：mobile-soft 有，mobile-dense 没有；/,
  );
  reports(check(shape("box?"), button()), /^Button 的参数 classNames：/);
});

test("两套都来自 react-native 的不比；一套自己声明、另一套继承来的算有", () => {
  assert.deepEqual(check(button("~style?"), button()), []);
  assert.deepEqual(check(button("multiline?"), button("~multiline?")), []);
});

test("只有一套有的组件不比", () => {
  assert.deepEqual(
    parityProblems(
      [
        { name: "mobile-dense", table: new Map() },
        { name: "mobile-soft", table: new Map([["Fab", button("label")]]) },
      ],
      [],
    ),
    [],
  );
});

const lacking: Exception = {
  component: "Button",
  name: "tight",
  lacking: "mobile-dense",
  reason: "外观不同",
};

test("写进例外的不报", () => {
  assert.deepEqual(check(button("tight?"), button(), [lacking]), []);
  const required: Exception = {
    component: "Button",
    name: "label",
    requiredIn: "mobile-soft",
    reason: "有默认文字",
  };
  assert.deepEqual(check(button("label"), button("label?"), [required]), []);
});

test("例外过期要报：已经一致，或缺的换了一套", () => {
  reports(check(button("tight?"), button("tight?"), [lacking]), /^例外过期：Button 的参数 tight/);
  const found = check(button(), button("tight?"), [lacking]);
  assert.equal(found.length, 2);
  assert.match(found[1] as string, /^例外过期/);
});

// 仓库现在的代码

test("移动端几套组件库同名组件的参数和部位一致", async () => {
  const libraries = (await loadLibraries()).filter(({ platform }) => platform === "mobile");
  assert.ok(libraries.length > 1);
  const sides = readSides(libraries);
  // 读漏了也会“一致”：挑几处确认真的读到了
  for (const { name, table } of sides) {
    assert.ok(table.get("Button")?.props.get("onPress")?.own, `${name} 的 Button`);
    assert.ok(table.get("TextField")?.parts?.size, `${name} 的 TextField`);
    assert.ok(table.has("Sheet"), `${name} 的 common/`);
  }
  assert.deepEqual(parityProblems(sides), []);
});
