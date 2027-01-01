import assert from "node:assert/strict";
import { test } from "node:test";
import {
  clashes,
  copiesOf,
  type FileItem,
  fileCopyName,
  filterFiles,
  freeName,
  itemDetail,
  kindOf,
  pathOf,
  sameNameProblem,
  sortFiles,
  splitFileName,
  treeOf,
  withCounts,
  withInside,
} from "../apps/showcase-desktop/src/layouts/files.ts";
import { splitName } from "../packages/desktop/src/common/file-name.ts";

const folder = (id: string, parent?: string, count?: number): FileItem => ({
  id,
  name: id,
  parent,
  folder: true,
  count,
  modified: "2026-12-01 10:00",
});
const file = (
  id: string,
  parent?: string,
  size = 1024,
  modified = "2026-12-02 10:00",
): FileItem => ({
  id,
  name: id,
  parent,
  size,
  modified,
});

const ALL = [
  file("说明.md"),
  folder("资料"),
  folder("会议", "资料"),
  file("录音.m4a", "会议", 5000, "2026-12-05 10:00"),
  file("合影.png", "会议", 9000, "2026-12-03 10:00"),
  folder("照片", "资料", 48),
];
const ids = (items: readonly { id: string }[]) => items.map(({ id }) => id);

test("文件夹里有几项：数一下，再加上没读进来的", () => {
  const counted = withCounts(ALL);
  const detail = (id: string) => itemDetail(counted.find((item) => item.id === id)!);
  assert.equal(detail("资料"), "2 项");
  assert.equal(detail("会议"), "2 项");
  assert.equal(detail("照片"), "48 项");
  assert.equal(detail("录音.m4a"), "5 KB");
  assert.equal(itemDetail({ ...file("a.md"), upload: "running" }), "正在上传");
});

test("树里文件夹在前，空文件夹也能展开", () => {
  const [first, second] = treeOf(ALL);
  assert.equal(first?.key, "资料");
  assert.equal(second?.key, "说明.md");
  assert.equal(second?.children, undefined);
  assert.deepEqual(first?.children?.[1]?.children, []);
});

test("从最上面一级走到一项，没有这一项时是空的", () => {
  assert.deepEqual(ids(pathOf(ALL, "录音.m4a")), ["资料", "会议", "录音.m4a"]);
  assert.deepEqual(pathOf(ALL, "没有"), []);
  assert.deepEqual(pathOf(ALL, undefined), []);
});

test("删文件夹时里面的一起", () => {
  assert.deepEqual([...withInside(ALL, ["会议"])], ["会议", "录音.m4a", "合影.png"]);
});

test("排序：文件夹一直在前面，名称里的数字按大小", () => {
  const items = [file("第10次.md"), file("第2次.md"), folder("z")];
  const by = (key: "name" | "added", direction: "asc" | "desc") =>
    ids(sortFiles(items, { key, direction }));
  assert.deepEqual(by("name", "asc"), ["z", "第2次.md", "第10次.md"]);
  assert.deepEqual(by("name", "desc"), ["z", "第10次.md", "第2次.md"]);
  assert.deepEqual(by("added", "desc"), ["z", "第2次.md", "第10次.md"]);
  const inside = ALL.filter(({ parent }) => parent === "会议");
  assert.deepEqual(ids(sortFiles(inside, { key: "size", direction: "desc" })), [
    "合影.png",
    "录音.m4a",
  ]);
  assert.deepEqual(ids(sortFiles(inside, { key: "modified", direction: "desc" })), [
    "录音.m4a",
    "合影.png",
  ]);
});

test("搜索和筛选", () => {
  assert.deepEqual(ids(filterFiles(ALL, "PNG 合")), ["合影.png"]);
  assert.deepEqual(ids(filterFiles(ALL, "", { kinds: ["audio", "text"], starred: false })), [
    "说明.md",
    "录音.m4a",
  ]);
  assert.deepEqual(ids(filterFiles(ALL, "", { kinds: [], starred: true })), []);
  assert.equal(kindOf({ name: "没有后缀" }), "other");
});

test("起名：不重名，副本带着后缀", () => {
  assert.equal(freeName("新建文件夹", []), "新建文件夹");
  assert.equal(freeName("新建文件夹", ["新建文件夹", "新建文件夹 2"]), "新建文件夹 3");
  assert.equal(fileCopyName({ name: "议程.md" }, ["议程.md"]), "议程 副本.md");
  assert.equal(
    fileCopyName({ name: "议程 副本.md" }, ["议程.md", "议程 副本.md"]),
    "议程 副本 2.md",
  );
  assert.equal(fileCopyName({ name: "v1.2", folder: true }, ["v1.2"]), "v1.2 副本");
  assert.equal(sameNameProblem(" A.md ", ["a.md"]), "已经有“A.md”了，换一个名称");
  assert.equal(sameNameProblem("b.md", ["a.md"]), undefined);
});

test("复制文件夹连里面的一起，放在原处时叫副本", () => {
  let next = 0;
  const make = { now: "2026-12-23 14:30", newId: () => `n${++next}` };
  const { copies, tops } = copiesOf(ALL, ["会议"], ({ parent }) => parent, make);
  assert.deepEqual(tops, ["n1"]);
  assert.deepEqual(
    copies.map(({ id, name, parent }) => [id, name, parent]),
    [
      ["n1", "会议 副本", "资料"],
      ["n2", "录音.m4a", "n1"],
      ["n3", "合影.png", "n1"],
    ],
  );
  assert.equal(copies[1]?.modified, make.now);
  // 放到别处，那里没有同名的，就不叫副本
  assert.equal(copiesOf(ALL, ["会议"], () => undefined, make).copies[0]?.name, "会议");
});

test("移过去会重名的", () => {
  const all = [...ALL, file("x", "资料"), { ...file("y"), name: "X" }];
  assert.deepEqual(clashes(all, ["y"], "资料"), ["X"]);
  assert.deepEqual(clashes(all, ["说明.md"], "资料"), []);
  // 从两个文件夹里一起剪切来的，互相重名
  const twins = [
    { ...file("a", "会议"), name: "旧版.md" },
    { ...file("b"), name: "旧版.md" },
  ];
  assert.deepEqual(clashes(twins, ["a", "b"], "资料"), ["旧版.md"]);
});

test("切后缀和组件的一样，小数点不算", () => {
  for (const name of ["议程.md", "发布说明 2.0", "第 1.5 节的内容", ".gitignore", "a.tar.gz"])
    assert.deepEqual(splitFileName({ name }), splitName(name));
  assert.equal(fileCopyName({ name: "发布说明 2.0" }, ["发布说明 2.0"]), "发布说明 2.0 副本");
});

test("复制出来的不带上传的样子", () => {
  const all: FileItem[] = [{ ...file("a.md"), upload: "running" }];
  const { copies } = copiesOf(all, ["a.md"], () => undefined, { now: "", newId: () => "n" });
  assert.equal(copies[0]?.upload, undefined);
});
