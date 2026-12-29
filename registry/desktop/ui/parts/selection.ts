export type SelectionMode = "single" | "multiple";

// 选中的规则：点、连选、全选、框选以后选中了哪些。列表、表格、树、文件共用。不依赖界面，测试直接加载这个文件

export type Selection = {
  /** 选中的 */
  keys: ReadonlySet<string>;
  /** Shift 连选从哪一项算起 */
  anchor: string | null;
  /** 上一次连选到哪一项。再按住 Shift 时，先去掉 anchor 到这里的一段，再加上新的一段 */
  end: string | null;
  /** 键盘停在哪一项，按 Tab 只停这一个 */
  focus: string | null;
};

/** 现在看得到的项，从上到下、从左到右。收起的文件夹里的、被搜索去掉的不算；滚到外面没画出来的也要写进来 */
export type Order = {
  keys: readonly string[];
  at: ReadonlyMap<string, number>;
  disabled: ReadonlySet<string>;
};

/** 按着哪些键。toggle 是 macOS 的 ⌘、Windows 的 Ctrl，range 是 Shift */
export type Held = { toggle: boolean; range: boolean };

export const FREE: Held = { toggle: false, range: false };
export const NOTHING: ReadonlySet<string> = new Set();
export const NO_SELECTION: Selection = { keys: NOTHING, anchor: null, end: null, focus: null };

/** 建一次索引，几千项时找位置不用从头扫 */
export const orderOf = (
  keys: readonly string[],
  disabled: ReadonlySet<string> = NOTHING,
): Order => ({ keys, at: new Map(keys.map((key, index) => [key, index])), disabled });

export const sameSet = (a: ReadonlySet<string>, b: ReadonlySet<string>): boolean =>
  a === b || (a.size === b.size && [...a].every((key) => b.has(key)));

export const sameOrder = (a: Order, b: Order): boolean =>
  a === b ||
  (a.keys.length === b.keys.length &&
    a.keys.every((key, index) => key === b.keys[index]) &&
    sameSet(a.disabled, b.disabled));

/** 看得到，而且没有禁用 */
export const canSelect = (order: Order, key: string | null): key is string =>
  key !== null && order.at.has(key) && !order.disabled.has(key);

/** 两项之间能选的，两头都算 */
export function between(order: Order, from: string, to: string): string[] {
  const a = order.at.get(from);
  const b = order.at.get(to);
  if (a === undefined || b === undefined) return [];
  return order.keys
    .slice(Math.min(a, b), Math.max(a, b) + 1)
    .filter((key) => !order.disabled.has(key));
}

/** 选中的里面看得到的，从上到下。操作只对它们生效，不会动到看不见的 */
export const shownOf = (keys: ReadonlySet<string>, order: Order): string[] =>
  keys.size === 0 ? [] : order.keys.filter((key) => keys.has(key));

const only = (now: Selection, key: string): Selection => ({
  keys: now.keys.size === 1 && now.keys.has(key) ? now.keys : new Set([key]),
  anchor: key,
  end: key,
  focus: key,
});

/** 去掉上一段、加上新的一段。没有变化时还是原来那个 Set */
function resize(now: Selection, order: Order, anchor: string, key: string, add: boolean) {
  const range = between(order, anchor, key);
  const wanted = new Set(range);
  const last = add || now.end === null ? [] : between(order, anchor, now.end);
  const removed = last.filter((item) => !wanted.has(item) && now.keys.has(item));
  const added = range.filter((item) => !now.keys.has(item));
  if (removed.length === 0 && added.length === 0) return now.keys;
  const keys = new Set(now.keys);
  for (const item of removed) keys.delete(item);
  for (const item of added) keys.add(item);
  return keys;
}

const start = (now: Selection, order: Order) =>
  [now.anchor, now.focus].find((key) => canSelect(order, key)) ??
  order.keys.find((key) => canSelect(order, key)) ??
  null;

/** 鼠标点一项 */
export function press(
  now: Selection,
  key: string,
  held: Held,
  order: Order,
  mode: SelectionMode = "multiple",
): Selection {
  if (!canSelect(order, key)) return now;
  if (mode === "single" || (!held.toggle && !held.range)) return only(now, key);
  if (!held.range) return toggle(now, key, order);
  const anchor = start(now, order);
  if (anchor === null) return now;
  const from = { ...now, end: now.anchor === anchor ? now.end : null };
  const keys = resize(from, order, anchor, key, held.toggle);
  // 本来就都选着的，不算开始了一段新的连选
  if (keys === now.keys) return { ...now, focus: key };
  return { keys, anchor, end: held.toggle ? anchor : key, focus: key };
}

/** 键盘移到一项。range 从锚点拉到这里，toggle 只移动焦点、不改选中 */
export function move(
  now: Selection,
  key: string,
  held: Held,
  order: Order,
  mode: SelectionMode = "multiple",
): Selection {
  if (!canSelect(order, key)) return now;
  if (held.toggle && !held.range) return { ...now, focus: key };
  if (mode === "single" || !held.range) return only(now, key);
  const anchor = start(now, order);
  if (anchor === null) return now;
  return { keys: resize(now, order, anchor, key, false), anchor, end: key, focus: key };
}

/** 复选框、⌘ 点按、⌥空格：加上这一项，已经选中的去掉。只能选一项时就是选它 */
export function toggle(
  now: Selection,
  key: string,
  order: Order,
  mode: SelectionMode = "multiple",
): Selection {
  if (!canSelect(order, key)) return now;
  if (mode === "single") return only(now, key);
  const keys = new Set(now.keys);
  if (!keys.delete(key)) keys.add(key);
  return { keys, anchor: key, end: key, focus: key };
}

/** 右键：没选中的先只选它，已经在选中的里面就都留着 */
export function contextPress(now: Selection, key: string, order: Order): Selection {
  if (!canSelect(order, key)) return now;
  return now.keys.has(key) ? { ...now, focus: key } : only(now, key);
}

/** 已经选中的，按下时先不动，松手再算：不然多选了几项以后没法一起拖走 */
export const waitsForRelease = (now: Selection, key: string, held: Held): boolean =>
  !held.range && now.keys.has(key) && (held.toggle || now.keys.size > 1);

export function allState(keys: ReadonlySet<string>, order: Order): "all" | "some" | "none" {
  const free = order.keys.filter((key) => !order.disabled.has(key));
  const count = free.filter((key) => keys.has(key)).length;
  return count === 0 ? "none" : count === free.length ? "all" : "some";
}

export function selectAll(now: Selection, order: Order): Selection {
  const full = allState(now.keys, order) === "all";
  return {
    ...now,
    keys: full ? now.keys : new Set(order.keys.filter((key) => !order.disabled.has(key))),
    end: now.anchor,
  };
}

export const clear = (now: Selection): Selection =>
  now.keys.size === 0 ? now : { ...now, keys: NOTHING, anchor: now.focus, end: now.focus };

/** 表头的复选框：没全选时全选，全选了就清空 */
export const toggleAll = (now: Selection, order: Order): Selection =>
  allState(now.keys, order) === "all" ? clear(now) : selectAll(now, order);

/** 框选。before 是开始拖之前的，hit 是现在碰到的。⌘ 或 Ctrl 是反选，Shift 是再加上 */
export function sweep(
  before: Selection,
  hit: readonly string[],
  held: Held,
  order: Order,
): Selection {
  const free = hit.filter((key) => canSelect(order, key));
  const keys = new Set(held.toggle || held.range ? before.keys : NOTHING);
  for (const key of free) {
    if (held.toggle && before.keys.has(key)) keys.delete(key);
    else keys.add(key);
  }
  const first = free[0] ?? before.anchor;
  return {
    keys: sameSet(keys, before.keys) ? before.keys : keys,
    anchor: first,
    end: first,
    focus: free.at(-1) ?? before.focus,
  };
}

/**
 * 不在列表里、但是还在的一项：返回它收在哪一行里，例如收起的文件夹；只是被搜索去掉了的返回 true。
 * 没有了的返回 undefined
 */
export type Hidden = (key: string) => string | boolean | null | undefined;

/**
 * 内容换了。已经没有的、变成禁用的不再选中，只是收起来了的还选着，从来没见过的也不动（可能还没读出来）。
 * 焦点那一项没有了，就移到原来位置的下一项，没有下一项就往前一项；收进了文件夹的，移到那个文件夹。
 * away 是换之前就不在列表里、但是见过的
 */
export function keep(
  now: Selection,
  before: Order,
  after: Order,
  hidden?: Hidden,
  away: ReadonlySet<string> = NOTHING,
): Selection {
  const stays = (key: string) =>
    after.at.has(key)
      ? !after.disabled.has(key)
      : !(before.at.has(key) || away.has(key)) || !!hidden?.(key);
  const kept = [...now.keys].filter(stays);
  const keys = kept.length === now.keys.size ? now.keys : new Set(kept);
  const near = (key: string | null): string | null => {
    if (key === null || canSelect(after, key)) return key;
    const row = hidden?.(key);
    if (typeof row === "string" && canSelect(after, row)) return row;
    // 变成禁用的还在新的里面，照新的次序找
    const { keys: list, at } = after.at.has(key) ? after : before;
    const from = at.get(key) ?? 0;
    return (
      list.slice(from).find((item) => canSelect(after, item)) ??
      list.slice(0, from).findLast((item) => canSelect(after, item)) ??
      null
    );
  };
  const focus = near(now.focus);
  const anchor = canSelect(after, now.anchor) ? now.anchor : focus;
  const end = canSelect(after, now.end) && anchor === now.anchor ? now.end : anchor;
  return keys === now.keys && focus === now.focus && anchor === now.anchor && end === now.end
    ? now
    : { keys, anchor, end, focus };
}

/** 选中的在外面换了，例如新建了一项：连选和焦点从新选中的第一项算起，还选着的就不动 */
export function follow(now: Selection, keys: ReadonlySet<string>, order: Order): Selection {
  const has = (key: string | null): key is string => key !== null && keys.has(key);
  const first = keys.size === 0 ? null : (order.keys.find((key) => keys.has(key)) ?? null);
  const anchor = has(now.anchor) ? now.anchor : (first ?? now.focus);
  return {
    keys,
    anchor,
    end: has(now.end) ? now.end : anchor,
    focus: has(now.focus) ? now.focus : (first ?? now.focus),
  };
}

/** 底座在两次渲染之间记着的。选中了哪些不记在这里，以外面传的为准 */
export type Tracked = {
  /** 连选从哪里算起、键盘停在哪里 */
  spot: Omit<Selection, "keys">;
  order: Order;
  /** 上一次外面传来的 */
  seen: ReadonlySet<string>;
  /** 自己交出去、外面还没传回来的，从早到晚。按住方向键时外面可能慢几拍，一次一次地传回来 */
  sent: readonly ReadonlySet<string>[];
  /** 选中的里面，不在列表里、但是知道还在的 */
  away: ReadonlySet<string>;
  /** 选中的有几个没了，画完以后要告诉外面 */
  owed?: ReadonlySet<string>;
  /** 选中的在外面换了，要滚到看得见，焦点也跟过去。每次都是新的对象 */
  shown?: { key: string };
  /** 选中的没了，已经替人换到旁边那一项，人还没有再点过、按过键 */
  replaced: boolean;
};

/** 还什么都没见过。刚打开就是从它换过来的 */
export const UNSEEN: Tracked = {
  spot: { anchor: null, end: null, focus: null },
  order: orderOf([]),
  seen: NOTHING,
  sent: [],
  away: NOTHING,
  replaced: false,
};

/** 外面一直不传回来时，最多记这么多次 */
const PENDING = 50;
/** 把新选中的交出去。它传回来时不当成外面自己换的 */
export const handOver = (last: Tracked, keys: ReadonlySet<string>): Tracked => ({
  ...last,
  sent: [...last.sent, keys].slice(-PENDING),
});

type Outside = {
  selected: ReadonlySet<string>;
  order: Order;
  hidden?: Hidden;
  keepSelected: boolean;
  selectable: boolean;
};

/** 内容或者选中在外面换了，记着的跟上。都没换时返回原来那一份 */
export function catchUp(
  last: Tracked,
  { selected, order, hidden, keepSelected, selectable }: Outside,
): Tracked {
  const moved = last.order !== order && !sameOrder(last.order, order);
  const changed = !sameSet(last.seen, selected);
  if (!moved && !changed) return last;

  const echo = changed ? last.sent.findIndex((keys) => sameSet(keys, selected)) : -1;
  const foreign = changed && echo < 0;
  const known = (key: string) => last.order.at.has(key) || last.away.has(key);
  // 数据后到、先选中再刷新出来的：选中的头一次出现，也当成外面换的
  const arrived =
    moved &&
    !foreign &&
    [...selected].some((key) => order.at.has(key)) &&
    ![...selected].some(known);
  let now: Selection = { ...last.spot, keys: selected };
  if (foreign || arrived) now = follow(now, selected, order);
  if (foreign || moved) now = keep(now, last.order, order, hidden, last.away);

  let { keys } = now;
  // 右边一直要显示着什么的，选中的没了就换成旁边那一项。人没有再动之前只换这一次：
  // “未读”这类选中就离开列表的，不拦会一封接一封选下去
  const emptied = keepSelected && keys.size === 0 && selected.size > 0;
  const beside = emptied && (foreign || !last.replaced) ? now.focus : null;
  const replaced = canSelect(order, beside);
  if (replaced) keys = new Set([beside]);

  const { anchor, end, focus } = now;
  return {
    spot: { anchor, end, focus },
    order,
    seen: selected,
    sent: foreign ? [] : last.sent.slice(echo + 1),
    away: new Set([...keys].filter((key) => !order.at.has(key) && (known(key) || hidden?.(key)))),
    owed: selectable && keys !== selected ? keys : undefined,
    shown: (foreign || arrived) && focus !== null && keys.has(focus) ? { key: focus } : last.shown,
    replaced: replaced || (last.replaced && !foreign),
  };
}
