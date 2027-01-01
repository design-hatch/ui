import assert from "node:assert/strict";
import { test } from "node:test";
import {
  allState,
  catchUp,
  clear,
  contextPress,
  follow,
  FREE,
  handOver,
  type Hidden,
  keep,
  move,
  NO_SELECTION,
  orderOf,
  press,
  sameOrder,
  type Selection,
  selectAll,
  shownOf,
  sweep,
  toggle,
  toggleAll,
  type Tracked,
  UNSEEN,
  waitsForRelease,
} from "../packages/desktop/src/parts/selection.ts";

const CMD = { toggle: true, range: false };
const SHIFT = { toggle: false, range: true };
const BOTH = { toggle: true, range: true };
const LETTERS = [..."abcdefgh"];
const ORDER = orderOf(LETTERS);
const keysOf = ({ keys }: Selection) => [...keys].sort().join("");
const selected = (keys: string, focus = keys.at(-1) ?? null): Selection => ({
  keys: new Set(keys),
  anchor: focus,
  end: focus,
  focus,
});

test("单击只选这一项，⌘ 加选、再点一次去掉", () => {
  let now = press(NO_SELECTION, "c", FREE, ORDER);
  assert.equal(keysOf(now), "c");
  now = press(now, "e", CMD, ORDER);
  assert.equal(keysOf(now), "ce");
  now = press(now, "c", CMD, ORDER);
  assert.equal(keysOf(now), "e");
  assert.equal(keysOf(press(now, "a", FREE, ORDER)), "a");
});

test("Shift 从上次点的那一项选到这里，再点别处换成新的一段，另外加选的留着", () => {
  let now = press(NO_SELECTION, "h", FREE, ORDER);
  now = press(now, "c", CMD, ORDER);
  now = press(now, "e", SHIFT, ORDER);
  assert.equal(keysOf(now), "cdeh");
  now = press(now, "a", SHIFT, ORDER);
  assert.equal(keysOf(now), "abch");
  assert.equal(now.anchor, "c");
  assert.equal(now.focus, "a");
});

test("⌘ 和 Shift 一起按只加不减", () => {
  let now = press(NO_SELECTION, "b", FREE, ORDER);
  now = press(now, "d", BOTH, ORDER);
  now = press(now, "f", CMD, ORDER);
  now = press(now, "g", BOTH, ORDER);
  assert.equal(keysOf(now), "bcdfg");
});

test("连选以后停在最后点的那一项，取消选中也不动，再按方向键从它接着走", () => {
  let now = press(selected("b"), "e", SHIFT, ORDER);
  assert.deepEqual([keysOf(now), now.focus], ["bcde", "e"]);
  now = clear(now);
  assert.deepEqual([keysOf(now), now.focus], ["", "e"]);
  now = move(now, "f", FREE, ORDER);
  assert.deepEqual([keysOf(now), now.focus], ["f", "f"]);
});

test("还没点过就按住 Shift，从第一个能选的算起", () => {
  const order = orderOf(LETTERS, new Set(["a", "c"]));
  assert.equal(keysOf(press(NO_SELECTION, "d", SHIFT, order)), "bd");
});

test("禁用的点不中，连选时跳过去", () => {
  const order = orderOf(LETTERS, new Set(["c"]));
  assert.equal(press(NO_SELECTION, "c", FREE, order), NO_SELECTION);
  assert.equal(keysOf(press(selected("b"), "d", SHIFT, order)), "bd");
  assert.equal(contextPress(NO_SELECTION, "c", order), NO_SELECTION);
});

test("只能选一项时，⌘ 和 Shift 都当单击", () => {
  const now = selected("b");
  for (const held of [CMD, SHIFT, BOTH])
    assert.equal(keysOf(press(now, "e", held, ORDER, "single")), "e");
  assert.equal(keysOf(toggle(now, "b", ORDER, "single")), "b");
  assert.equal(keysOf(move(now, "c", SHIFT, ORDER, "single")), "c");
});

test("方向键移到哪里选到哪里；只移动焦点时不改选中", () => {
  const down = move(selected("b"), "c", FREE, ORDER);
  assert.equal(keysOf(down), "c");
  const longer = move(move(down, "d", SHIFT, ORDER), "e", SHIFT, ORDER);
  assert.equal(keysOf(longer), "cde");
  assert.equal(keysOf(move(longer, "b", SHIFT, ORDER)), "bc");
  for (const mode of ["single", "multiple"] as const) {
    const aside = move(selected("b"), "c", CMD, ORDER, mode);
    assert.equal(keysOf(aside), "b");
    assert.equal(aside.focus, "c");
  }
});

test("右键没选中的只选它，已经在选中的几项里就都留着", () => {
  const now = selected("bcd");
  assert.equal(keysOf(contextPress(now, "g", ORDER)), "g");
  const same = contextPress(now, "c", ORDER);
  assert.equal(same.keys, now.keys);
  assert.equal(same.focus, "c");
});

test("多选里的一项松手才算，不然没法一起拖走", () => {
  assert.equal(waitsForRelease(selected("bcd"), "c", FREE), true);
  assert.equal(waitsForRelease(selected("bcd"), "c", CMD), true);
  assert.equal(waitsForRelease(selected("bcd"), "e", FREE), false);
  assert.equal(waitsForRelease(selected("b"), "b", FREE), false);
  assert.equal(waitsForRelease(selected("bcd"), "c", SHIFT), false);
});

test("全选不含禁用的，表头的复选框在全选和清空之间换", () => {
  const order = orderOf(LETTERS, new Set(["a", "h"]));
  const all = selectAll(selected("c"), order);
  assert.equal(keysOf(all), "bcdefg");
  assert.equal(allState(all.keys, order), "all");
  assert.equal(allState(new Set("ab"), order), "some");
  assert.equal(allState(new Set("a"), order), "none");
  assert.equal(allState(new Set(), orderOf([])), "none");
  assert.equal(selectAll(all, order).keys, all.keys);
  assert.equal(keysOf(toggleAll(all, order)), "");
  assert.equal(keysOf(toggleAll(selected("b"), order)), "bcdefg");
});

test("取消选中以后，焦点还在原处", () => {
  const now = clear(selected("bcd", "c"));
  assert.equal(now.keys.size, 0);
  assert.equal(now.focus, "c");
  assert.equal(clear(now), now);
});

test("框选：⌘ 反选，Shift 追加，松开修饰键只选框住的", () => {
  const before = selected("bc");
  assert.equal(keysOf(sweep(before, ["c", "d"], FREE, ORDER)), "cd");
  assert.equal(keysOf(sweep(before, ["c", "d"], CMD, ORDER)), "bd");
  assert.equal(keysOf(sweep(before, ["c", "d"], SHIFT, ORDER)), "bcd");
  assert.equal(keysOf(sweep(before, [], FREE, ORDER)), "");
  // 框回原样时还是原来那一份，不用再通知一遍
  assert.equal(sweep(before, ["c"], SHIFT, ORDER).keys, before.keys);
});

test("内容换了：没有了的去掉，焦点落到原来位置的下一项，没有下一项就往前", () => {
  const after = orderOf([..."abegh"]);
  const now = keep(selected("bcd", "c"), ORDER, after);
  assert.equal(keysOf(now), "b");
  assert.equal(now.focus, "e");
  assert.equal(keep(selected("gh", "h"), ORDER, orderOf([..."abc"])).focus, "c");
  assert.deepEqual(keep(selected("a"), ORDER, orderOf([])), NO_SELECTION);
});

test("内容换了：变成禁用的不再选中，选中的都在时什么也不变", () => {
  const now = selected("bc", "c");
  const after = orderOf(LETTERS, new Set(["c"]));
  assert.equal(keysOf(keep(now, ORDER, after)), "b");
  assert.equal(keep(now, ORDER, orderOf([..."xbcy"])), now);
});

test("收起的文件夹里、被搜索去掉的还选着，焦点移到文件夹；还没读出来的不动", () => {
  const after = orderOf([..."abfgh"]);
  const folded = keep(selected("cde", "d"), ORDER, after, (key) =>
    "cde".includes(key) ? "b" : null,
  );
  assert.equal(keysOf(folded), "cde");
  assert.equal(folded.focus, "b");
  const filtered = keep(selected("d"), ORDER, after, () => true);
  assert.equal(keysOf(filtered), "d");
  assert.equal(filtered.focus, "f");
  assert.equal(keysOf(keep(selected("z"), orderOf([]), ORDER)), "z");
});

test("选中的在外面换了，焦点跟过去；还选着的不动", () => {
  assert.equal(follow(selected("b"), new Set("g"), ORDER).focus, "g");
  assert.equal(follow(selected("b"), new Set("fd"), ORDER).focus, "d");
  assert.equal(follow(selected("b"), new Set("bg"), ORDER).focus, "b");
  assert.equal(follow(selected("b"), new Set(), ORDER).focus, "b");
});

/** 一张列表在外面看来的样子，一次一次地换 */
function watching({ keepSelected = false, hidden }: { keepSelected?: boolean; hidden?: Hidden }) {
  let last: Tracked = UNSEEN;
  let order = orderOf([]);
  let keys: ReadonlySet<string> = new Set();
  const step = () => {
    last = catchUp(last, { selected: keys, order, hidden, keepSelected, selectable: true });
    return last;
  };
  return {
    list: (now: string, disabled = "") => {
      order = orderOf([...now], new Set(disabled));
      return step();
    },
    select: (now: string) => {
      keys = new Set(now);
      return step();
    },
    /** 人自己点的，外面马上照着传回来 */
    pick: (now: string) => {
      last = handOver({ ...last, spot: selected(now) }, new Set(now));
      keys = new Set(now);
      return step();
    },
    /** 底座说有几个没了，外面照着改 */
    settle: () => {
      const { owed } = last;
      if (!owed) return last;
      last = handOver({ ...last, owed: undefined }, owed);
      keys = owed;
      return step();
    },
    act: () => (last = { ...last, replaced: false }),
  };
}
const spotOf = ({ spot: { anchor, end, focus } }: Tracked) => [anchor, end, focus];
const owedOf = ({ owed }: Tracked) => owed && [...owed].sort().join("");

test("一打开就选着的：连选从它算起，要滚到它；选着禁用的，告诉外面去掉", () => {
  const list = watching({});
  list.select("ce");
  const now = list.list("abcdefgh");
  assert.deepEqual(spotOf(now), ["c", "c", "c"]);
  assert.deepEqual(now.shown, { key: "c" });
  assert.equal(now.owed, undefined);

  const other = watching({});
  other.select("bc");
  assert.equal(owedOf(other.list("abcd", "b")), "c");
  assert.equal(other.settle().owed, undefined);
  assert.equal(owedOf(other.select("bd")), "d");
});

test("都没换时还是原来那一份，内容一样的新数组也不算换了", () => {
  const list = watching({});
  const first = list.list("abc");
  assert.equal(list.list("abc"), first);
  assert.equal(list.select(""), first);
});

test("数据后到、先选中再刷新出来的，头一次出现时当成外面换了选中", () => {
  const list = watching({});
  assert.equal(list.select("f").shown, undefined);
  assert.deepEqual(list.list("abcdefgh").shown, { key: "f" });

  list.pick("b");
  const waiting = list.select("x");
  assert.deepEqual(spotOf(waiting), ["b", "b", "b"]);
  const came = list.list("abcdefghx");
  assert.deepEqual(spotOf(came), ["x", "x", "x"]);
  assert.deepEqual(came.shown, { key: "x" });
  // 见过的不算头一次，已经有一项看得到的也不算
  assert.equal(list.list("xabcdefgh").shown, came.shown);
  const { shown } = list.pick("ay");
  assert.equal(list.list("xyabcdefgh").shown, shown);
});

test("自己选的，外面照着传回来时不当成外面换的；慢几拍、一次一次传回来的也一样", () => {
  const list = watching({});
  const { shown } = list.list("abcdefgh");
  assert.equal(list.pick("c").shown, shown);
  // 连着按两下 ↓，外面先传回来前一次的
  let last = list.pick("d");
  last = handOver({ ...last, spot: selected("e") }, new Set("e"));
  last = handOver({ ...last, spot: selected("f") }, new Set("f"));
  const outside = { order: last.order, keepSelected: false, selectable: true };
  last = catchUp(last, { ...outside, selected: new Set("e") });
  assert.deepEqual([spotOf(last), last.shown], [["f", "f", "f"], shown]);
  last = catchUp(last, { ...outside, selected: new Set("f") });
  assert.deepEqual([spotOf(last), last.shown, last.sent], [["f", "f", "f"], shown, []]);
  // 真的是外面换的
  last = catchUp(last, { ...outside, selected: new Set("b") });
  assert.deepEqual([spotOf(last), last.shown], [["b", "b", "b"], { key: "b" }]);
});

test("一直要选着的：选中的没了换成旁边那一项，人没有再动之前只换一次", () => {
  const list = watching({ keepSelected: true });
  list.list("abcdefgh");
  list.pick("c");
  // “未读”筛选：选中就标成已读，从列表里去掉
  assert.equal(owedOf(list.list("abdefgh")), "d");
  list.settle();
  assert.equal(owedOf(list.list("abefgh")), "");
  assert.equal(list.settle().spot.focus, "e");
  // 人又点了一项，再没了就再换一次
  list.act();
  list.pick("b");
  assert.equal(owedOf(list.list("aefgh")), "e");
});

test("外面换成了禁用的，一直要选着的就换成它的下一项", () => {
  const list = watching({ keepSelected: true });
  list.list("abcdefgh", "cd");
  list.pick("a");
  const now = list.select("c");
  assert.deepEqual([owedOf(now), now.spot.focus, now.shown], ["e", "e", { key: "e" }]);
});

test("被搜索去掉的还选着；这时候又在别处删了的，下一次换内容时去掉", () => {
  let data = "abcdefgh";
  const list = watching({ hidden: (key) => data.includes(key) });
  list.list(data);
  list.pick("bc");
  assert.equal(list.list("bfg").owed, undefined);
  data = "abdefgh";
  assert.equal(owedOf(list.list(data)), "b");
  // 知道收在文件夹里的，展开时出现不算头一次
  const tree = watching({ hidden: (key) => (key === "x" ? "a" : false) });
  tree.select("x");
  tree.list("abc");
  assert.equal(tree.list("axbc").shown, undefined);
});

test("操作只对看得到的选中项生效，按显示的先后", () => {
  assert.deepEqual(shownOf(new Set(["z", "d", "b"]), ORDER), ["b", "d"]);
  assert.equal(sameOrder(ORDER, orderOf(LETTERS)), true);
  assert.equal(sameOrder(ORDER, orderOf(LETTERS, new Set(["a"]))), false);
});

/**
 * 和 Base UI 的列表框对照，菜单、选项面板和列表按起来才是一回事。它没有导出，直接读安装的文件。
 * 连选没有产生变化、接着按 Shift 加方向键时它从焦点重新算，这里一律从锚点算，所以两种不混在一起比
 */
test("随便点一万多下，结果和 Base UI 一样", async () => {
  const file = new URL(
    "../node_modules/@base-ui/react/listbox/utils/listSelection.mjs",
    import.meta.url,
  );
  // 没有类型，只用到下面这几个
  const { ListSelection } = (await import(file.href)) as {
    ListSelection: new (store: object) => {
      press: (at: number, held: { ctrlKey?: boolean; shiftKey?: boolean }) => void;
      moveTo: (at: number) => void;
      extendTo: (at: number, range: unknown) => void;
      getKeyboardRange: (from: number) => unknown;
      endKeyboardRange: () => void;
      selectAll: () => void;
    };
  };
  let seed = 7;
  const random = (count: number) =>
    ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) >> 8) % count;
  const keys = [..."abcdefghijkl"];
  const at = (index: number) => keys[index] ?? "";

  const compare = (names: string[], rounds: number) => {
    for (let round = 0; round < rounds; round++) {
      const disabled = new Set(keys.filter(() => random(6) === 0));
      const order = orderOf(keys, disabled);
      let mine = NO_SELECTION;
      const state = { multiple: "opt-in", value: [] as string[] };
      const base = new ListSelection({
        state,
        getValueAt: at,
        indexOfValue: (value: string) => keys.indexOf(value),
        getCount: () => keys.length,
        isItemDisabled: (index: number) => disabled.has(at(index)),
        getTabStopIndex: () => {
          const first = keys.findIndex((key) => state.value.includes(key));
          return first >= 0 ? first : keys.findIndex((key) => !disabled.has(key));
        },
        commitSelection: (next: string[]) => {
          state.value = next;
          return { isCanceled: false };
        },
      });
      let active: number | null = null;
      const trail: string[] = [];
      for (let turn = 0; turn < 8; turn++) {
        const name = names[random(names.length)] ?? "";
        const index = random(keys.length);
        const key = at(index);
        if (disabled.has(key) || (name === "extend" && active === null)) continue;
        const range = name === "extend" ? base.getKeyboardRange(active ?? 0) : undefined;
        if (active !== index) base.endKeyboardRange();
        active = index;
        trail.push(`${name} ${key}`);
        if (name === "click") {
          base.press(index, {});
          mine = press(mine, key, FREE, order);
        } else if (name === "toggle") {
          base.press(index, { ctrlKey: true });
          mine = press(mine, key, CMD, order);
        } else if (name === "range") {
          base.press(index, { shiftKey: true });
          mine = press(mine, key, SHIFT, order);
        } else if (name === "add") {
          base.press(index, { shiftKey: true, ctrlKey: true });
          mine = press(mine, key, BOTH, order);
        } else if (name === "arrow") {
          base.moveTo(index);
          mine = move(mine, key, FREE, order);
        } else if (name === "extend") {
          base.extendTo(index, range);
          mine = move(mine, key, SHIFT, order);
        }
        assert.equal(
          keysOf(mine),
          [...state.value].sort().join(""),
          `${trail.join("，")}（禁用 ${[...disabled].join("") || "无"}）`,
        );
      }
    }
  };
  compare(["click", "toggle", "range", "add", "arrow"], 1000);
  compare(["click", "toggle", "arrow", "extend"], 1000);
});
