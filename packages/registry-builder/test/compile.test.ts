import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { resolve, sep } from "node:path";
import { test } from "node:test";
import { compileError } from "../src/compile.ts";
import { root } from "../src/items.ts";

const path = "packages/base-native/src/sample.ts";
/** 一个用手势 hook 的文件，config 是写进配置对象里的内容 */
const gesture = (config: string) => `
import { usePanGesture } from "react-native-gesture-handler";
const SLOP = [-10, 10] as const;
export function useDrag(sideways: boolean, extra: object) {
  return usePanGesture({
    ${config}
    onUpdate: () => {
      "worklet";
    },
  });
}`;

test("手势配置里用展开写法编译不过", () => {
  for (const config of [
    "...(sideways ? { activeOffsetX: SLOP } : { activeOffsetY: SLOP }),",
    "...extra,",
  ]) {
    const found = compileError(path, gesture(config));
    assert.match(found ?? "", /^packages\/base-native\/src\/sample\.ts: .*SpreadElement/);
    assert.match(found ?? "", /逐个写出来/);
  }
});

test("逐个写出属性，以及别处的展开，都能过", () => {
  const config = "activeOffsetX: sideways ? SLOP : undefined,";
  assert.equal(compileError(path, gesture(config)), undefined);
  assert.equal(
    compileError(path, "export const merge = (a: object) => ({ ...a, b: 1 });"),
    undefined,
  );
});

test("移动端的展示应用都没有自己的 Babel 配置", () => {
  // 加了以后，compileError 也要读它，不然查的就不是应用实际用的转换
  const apps = globSync("apps/showcase-mobile-*/package.json", { cwd: root });
  assert.ok(apps.length > 1, `只找到 ${apps.length} 个展示应用`);
  const configs = ["babel.config.*", ".babelrc*"].map((name) => `apps/showcase-mobile-*/${name}`);
  assert.deepEqual(globSync(configs, { cwd: root }), []);
});

test("基础库和各套组件库的源码都编译得过", () => {
  const files = globSync("packages/{base-native,mobile-*}/src/**/*.{ts,tsx}", { cwd: root }).map(
    (file) => file.split(sep).join("/"),
  );
  assert.ok(files.length > 100, `只找到 ${files.length} 个文件`);
  const found = files.flatMap(
    (file) => compileError(file, readFileSync(resolve(root, file), "utf8")) ?? [],
  );
  assert.deepEqual(found, []);
});
