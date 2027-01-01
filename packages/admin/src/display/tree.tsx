"use client";

import { ChevronDown, ChevronRight, File, Folder, FolderOpen } from "lucide-react";
import {
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { CheckMark } from "../parts/check-mark.tsx";
import { useFocusKeep } from "@ui/base-web/focus-return";
import { useFieldDisabled } from "../parts/field-context.ts";
import { cx, focusInner, isComposing, layer, mergeClasses } from "../common/lib.ts";
import { PanelNoMatch } from "../parts/panel-notice.tsx";
import { SearchField } from "../form/search-field.tsx";
import { Spinner } from "../feedback/spinner.tsx";
import {
  checkStates,
  flattenNodes,
  matchTree,
  parentsOf,
  toggleCheck,
  type TreeCheck,
  type TreeNode,
  type TreeRow,
  walkTree,
} from "../parts/tree-data.ts";
import { useFilterText } from "../parts/use-filter-text.ts";

export type { TreeNode } from "../parts/tree-data.ts";

type TreeBase = {
  nodes: readonly TreeNode[];
  /** 展开着哪些。不传就由组件自己管 */
  expanded?: readonly string[];
  /** 一开始展开哪些，all 是全部。不传时展开到已选的那几项 */
  defaultExpanded?: readonly string[] | "all";
  onExpandedChange?: (expanded: string[]) => void;
  /**
   * 展开 lazy 的一项时调用。读到以后由页面把 children 放进 nodes，再让 Promise 完成；
   * 让 Promise 失败，下面会出现“重试”
   */
  onLoad?: (value: string) => Promise<unknown>;
  /** 都不能选，还能展开和搜索。放在表单项里不用传，跟着表单项走 */
  disabled?: boolean;
  /** 传了就在上面带搜索，例如“搜索部门” */
  searchPlaceholder?: string;
  /** 正在读取下级、没有读出来时，下级的位置上写什么 */
  loadingText?: string;
  failedText?: string;
  retryLabel?: string;
  /**
   * 每一行右边的操作，一般是一个带菜单的 sm 图标按钮。悬停或键盘停到这一行时出现，触屏上一直露着。
   * 键盘停在这一行上，再按一次 Tab 就到它
   */
  actions?: (node: TreeNode) => ReactNode;
  /** 读屏念的名称，例如“部门” */
  "aria-label": string;
  /** 只用来排布。限制了高度时，树在里面滚动 */
  className?: string;
  /** 指向键盘停在的那一行。删除前要先确认的，传给 ConfirmDialog 的 focusAfterConfirm */
  ref?: Ref<HTMLElement>;
};

export type TreeProps = TreeBase &
  (
    | {
        multiple?: false;
        /** 没有选时是 null */
        value: string | null;
        onValueChange: (value: string) => void;
      }
    | {
        /** 每一项前面带勾选，勾上级等于勾它下面的全部，搜索时没露出来的也算 */
        multiple: true;
        /** 勾上的最末一级。也可以写上级，等于写它下面的全部 */
        value: readonly string[];
        /** 只给最末一级；还没读取下级的，给它自己 */
        onValueChange: (value: string[]) => void;
      }
  );

type LoadState = "loading" | "failed" | "done";

/** 停下来多久，再打字就重新开始找，单位毫秒 */
const TYPING_PAUSE = 600;

const NONE: readonly string[] = [];

const rowKey = (value: string) => `row ${value}`;
const retryKey = (value: string) => `retry ${value}`;

/**
 * 树 Tree：组织、目录和分类。点箭头展开，点文字选中。超过 5 级时改用面包屑逐级进入。
 * 整棵树只停一次 Tab：↑↓ 移动，→ 展开或进到下级，← 收起或回到上级，直接打字跳到对应的一项
 */
export function Tree(props: TreeProps) {
  const {
    nodes,
    expanded,
    defaultExpanded,
    onExpandedChange,
    onLoad,
    disabled,
    searchPlaceholder,
    loadingText = "正在加载",
    failedText = "没有加载出来",
    retryLabel = "重试",
    actions,
    "aria-label": label,
    className,
    ref,
  } = props;
  const locked = useFieldDisabled(disabled);
  const picked = props.multiple ? props.value : props.value === null ? [] : [props.value];

  const [own, setOwn] = useState<readonly string[]>(() => {
    if (defaultExpanded !== "all") return defaultExpanded ?? parentsOf(nodes, picked);
    const all: string[] = [];
    walkTree(nodes, (node) => node.children?.length && all.push(node.value));
    return all;
  });
  const opened = expanded ?? own;

  const filter = useFilterText();
  const match = useMemo(() => matchTree(nodes, filter.query), [nodes, filter.query]);
  /** 搜索时自动展开的，又被手动收起了哪些。换了搜索的字就不算了 */
  const [folded, setFolded] = useState({ query: "", values: [] as readonly string[] });
  const closed = folded.query === filter.query ? folded.values : NONE;

  const rows = useMemo(() => {
    const open = new Set(opened);
    const shut = new Set(closed);
    return flattenNodes(
      nodes,
      ({ value }) => (match?.open.has(value) ? !shut.has(value) : open.has(value)),
      match,
    );
  }, [nodes, opened, closed, match]);
  const states = useMemo(
    () => (props.multiple ? checkStates(nodes, props.value) : null),
    [nodes, props.multiple, props.value],
  );

  const [loads, setLoads] = useState<ReadonlyMap<string, LoadState>>(new Map());
  const loading = useRef(new Set<string>());
  const markLoad = (value: string, state: LoadState | null) =>
    setLoads((last) => {
      const next = new Map(last);
      if (state) next.set(value, state);
      else next.delete(value);
      return next;
    });
  const waiting = ({ node, expanded: open }: TreeRow) => open && !node.children;
  // 展开了又还没读取的，去读。一开始就展开着的也算
  useEffect(() => {
    if (!onLoad) return;
    for (const row of rows) {
      const { value, children } = row.node;
      // 读到的已经放进来了，记录不留着：外面换了一批数据、下级又没有了时，才会再读
      if (children && loads.get(value) === "done") markLoad(value, null);
      if (!waiting(row) || loads.has(value) || loading.current.has(value)) continue;
      loading.current.add(value);
      markLoad(value, "loading");
      const finish = (state: LoadState) => {
        loading.current.delete(value);
        markLoad(value, state);
      };
      onLoad(value).then(
        () => finish("done"),
        () => finish("failed"),
      );
    }
  });

  /** 键盘能停的每一行，从上到下 */
  const stops = rows.flatMap((row) => {
    const { value } = row.node;
    const failed = waiting(row) && loads.get(value) === "failed";
    return [
      { key: rowKey(value), row, retry: false },
      ...(failed ? [{ key: retryKey(value), row, retry: true }] : []),
    ];
  });
  const byKey = new Map(stops.map((stop) => [stop.key, stop]));
  const stopAt = (key: string | null) => (key === null ? undefined : byKey.get(key));

  /** 键盘停在哪一行；它不见了时，停到补上来的一行 */
  const [active, setActive] = useState<{ key: string; index: number } | null>(null);
  const selected = picked.map(rowKey).find((key) => stopAt(key));
  const tabStop =
    stopAt(active?.key ?? null)?.key ??
    (active && stops[Math.min(active.index, stops.length - 1)]?.key) ??
    selected ??
    stops[0]?.key;

  const base = useId();
  const box = useRef<HTMLDivElement>(null);
  const idOf = (key: string) => `${base}${encodeURIComponent(key)}`;
  const elementOf = (key: string | undefined) =>
    key === undefined ? null : document.getElementById(idOf(key));
  const focusOn = (key: string | undefined) => elementOf(key)?.focus();
  const keep = useFocusKeep(box, () => elementOf(tabStop));
  useImperativeHandle(ref, () => elementOf(tabStop) as HTMLElement);

  const expand = (node: TreeNode, open: boolean) => {
    const { value } = node;
    if (match?.open.has(value)) {
      setFolded({
        query: filter.query,
        values: open ? closed.filter((item) => item !== value) : [...closed, value],
      });
      return;
    }
    // 收起再展开，就再读一次
    if (!open && loads.has(value) && loads.get(value) !== "loading") markLoad(value, null);
    const next = open ? [...opened, value] : opened.filter((item) => item !== value);
    setOwn(next);
    onExpandedChange?.(next);
  };
  const pick = (node: TreeNode) => {
    if (locked || node.disabled) return;
    if (props.multiple) props.onValueChange(toggleCheck(nodes, props.value, node));
    else props.onValueChange(node.value);
  };
  const retry = (node: TreeNode) => {
    // “重试”这一行马上就没了
    focusOn(rowKey(node.value));
    markLoad(node.value, null);
  };

  /** 事件从哪一行来。菜单这类画在别处的，也会传到这里，不算 */
  const stopOf = ({ currentTarget, target }: { currentTarget: Element; target: EventTarget }) => {
    const element = (target as Element).closest<HTMLElement>("[data-stop]");
    if (!element || !currentTarget.contains(element)) return undefined;
    return stopAt(element.dataset["stop"] ?? null);
  };

  const onClick = (event: MouseEvent) => {
    const stop = stopOf(event);
    if (!stop) return;
    setActive({ key: stop.key, index: stops.indexOf(stop) });
    const { row } = stop;
    const target = event.target as Element;
    if (target.closest("[data-actions]")) return;
    if (stop.retry) retry(row.node);
    else if (row.expandable && target.closest("[data-arrow]")) expand(row.node, !row.expanded);
    else pick(row.node);
  };

  const typed = useRef({ text: "", time: 0 });
  /** 打字跳到开头对得上的一项，从现在的下一项找起 */
  const jump = (key: string, from: number, time: number) => {
    const last = typed.current;
    const text = (time - last.time > TYPING_PAUSE ? "" : last.text) + key.toLowerCase();
    typed.current = { text, time };
    // 同一个字母连着按，在这个字母开头的几项里轮着走
    const same = [...text].every((letter) => letter === text[0]);
    const wanted = same ? text.slice(0, 1) : text;
    const start = same ? from + 1 : from;
    const order = [...stops.slice(start), ...stops.slice(0, start)];
    focusOn(
      order.find(({ retry: again, row }) => !again && startsWith(row.node.label, wanted))?.key,
    );
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const stop = stopOf(event);
    if (
      !stop ||
      (event.target as Element).getAttribute("role") !== "treeitem" ||
      isComposing(event)
    )
      return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const index = stops.indexOf(stop);
    const { node, parent, expandable, expanded: open } = stop.row;
    const { key } = event;
    if (key === "ArrowDown") focusOn(stops[index + 1]?.key);
    else if (key === "ArrowUp") focusOn(stops[index - 1]?.key);
    else if (key === "Home") focusOn(stops[0]?.key);
    else if (key === "End") focusOn(stops.at(-1)?.key);
    else if (key === "ArrowRight") {
      if (stop.retry || !expandable) return;
      if (!open) expand(node, true);
      else if (node.children || loads.get(node.value) === "failed") focusOn(stops[index + 1]?.key);
    } else if (key === "ArrowLeft") {
      if (stop.retry) focusOn(rowKey(node.value));
      else if (open) expand(node, false);
      else if (parent) focusOn(rowKey(parent.value));
    } else if (key === "Enter" || key === " ") {
      if (event.repeat) return event.preventDefault();
      if (stop.retry) retry(node);
      else pick(node);
    } else if ([...key].length === 1) jump(key, index, event.timeStamp);
    else return;
    event.preventDefault();
  };

  // 焦点在搜索框里时，用 ↑↓ 在下面的结果里走，回车选中
  const [searching, setSearching] = useState(false);
  const [hint, setHint] = useState<{ query: string; key: string } | null>(null);
  const firstHit = match && rows.find(({ node }) => match.hits.has(node.value) && !node.disabled);
  const pointed = !searching
    ? undefined
    : hint?.query === filter.query && stopAt(hint.key)
      ? hint.key
      : firstHit && rowKey(firstHit.node.value);
  const onSearchKeyDown = (event: KeyboardEvent) => {
    if (isComposing(event)) return;
    const { key } = event;
    if (key === "Enter") {
      // 不提交外面的表单
      event.preventDefault();
      if (!filter.settled) return filter.settle();
      const stop = stopAt(pointed ?? null);
      if (!stop || event.repeat) return;
      if (stop.retry) markLoad(stop.row.node.value, null);
      else pick(stop.row.node);
    } else if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault();
      const now = stops.findIndex((stop) => stop.key === pointed);
      const next =
        now < 0 ? 0 : Math.min(Math.max(now + (key === "ArrowDown" ? 1 : -1), 0), stops.length - 1);
      const to = stops[next];
      if (!to) return;
      setHint({ query: filter.query, key: to.key });
      elementOf(to.key)?.scrollIntoView({ block: "nearest" });
    }
  };

  const treeId = `${base}tree`;
  return (
    <div className={mergeClasses("flex min-w-0 flex-col gap-0.5", className)}>
      {searchPlaceholder !== undefined && (
        <div className="shrink-0 p-1">
          <SearchField
            {...filter.field}
            placeholder={searchPlaceholder}
            aria-controls={treeId}
            aria-activedescendant={pointed ? idOf(pointed) : undefined}
            onKeyDown={onSearchKeyDown}
            onFocus={() => setSearching(true)}
            onBlur={() => {
              setSearching(false);
              setHint(null);
            }}
          />
        </div>
      )}
      {rows.length === 0 && match && <PanelNoMatch />}
      <div
        ref={box}
        id={treeId}
        role="tree"
        aria-label={label}
        aria-multiselectable={props.multiple || undefined}
        onClick={onClick}
        onKeyDown={onKeyDown}
        onFocus={(event: FocusEvent<HTMLElement>) => {
          keep.onFocus();
          const stop = stopOf(event);
          if (stop) setActive({ key: stop.key, index: stops.indexOf(stop) });
        }}
        onBlur={keep.onBlur}
        className="relative flex min-h-0 flex-col gap-0.5 overflow-y-auto"
      >
        {rows.map((row) => {
          const { value } = row.node;
          const key = rowKey(value);
          const load = loads.get(value);
          return [
            <Row
              key={key}
              id={idOf(key)}
              stop={key}
              row={row}
              disabled={locked || row.node.disabled === true}
              check={states?.get(value)}
              selected={!states && picked.includes(value)}
              active={key === tabStop}
              pointed={key === pointed}
              busy={waiting(row) && load === "loading"}
              actions={actions?.(row.node)}
            />,
            waiting(row) && load !== "done" && (
              <LoadRow
                key={retryKey(value)}
                id={idOf(retryKey(value))}
                stop={retryKey(value)}
                level={row.level + 1}
                failed={load === "failed"}
                texts={[loadingText, failedText, retryLabel]}
                active={retryKey(value) === tabStop}
                pointed={retryKey(value) === pointed}
              />
            ),
          ];
        })}
      </div>
    </div>
  );
}

const startsWith = (label: string, text: string) => label.toLowerCase().startsWith(text);

/** 每一级缩进 20 */
const indent = (level: number) => ({ paddingLeft: 8 + level * 20 });

const rowBox = cx(
  layer,
  focusInner,
  "group/node flex h-8 w-full shrink-0 cursor-default items-center gap-1 rounded-ui-md pr-2 text-ui-md select-none hover:after:bg-ui-bg-hover data-pointed:after:bg-ui-bg-hover forced-colors:data-pointed:outline-2 forced-colors:data-pointed:-outline-offset-2",
);

type StopProps = {
  id: string;
  stop: string;
  active: boolean;
  /** 焦点在搜索框里，用方向键走到了这一行 */
  pointed: boolean;
};

type RowProps = StopProps & {
  row: TreeRow;
  disabled: boolean;
  /** 勾选的树才有 */
  check: TreeCheck | undefined;
  selected: boolean;
  busy: boolean;
  actions: ReactNode;
};

/** 树节点 TreeItem */
function Row({
  id,
  stop,
  row: { node, level, position, siblings, expandable, expanded },
  disabled,
  check,
  selected,
  active,
  pointed,
  busy,
  actions,
}: RowProps) {
  const { label, count } = node;
  const Arrow = expanded ? ChevronDown : ChevronRight;
  const Icon =
    node.icon ?? (check ? undefined : expandable ? (expanded ? FolderOpen : Folder) : File);
  const aside = disabled ? "text-ui-text-disabled" : "text-ui-text-secondary";
  return (
    <div
      id={id}
      data-stop={stop}
      data-pointed={pointed || undefined}
      role="treeitem"
      aria-labelledby={count === undefined ? `${id}-label` : `${id}-label ${id}-count`}
      aria-level={level + 1}
      aria-posinset={position}
      aria-setsize={siblings}
      aria-expanded={expandable ? expanded : undefined}
      aria-selected={check ? undefined : selected}
      aria-checked={check && (check === "mixed" ? "mixed" : check === "on")}
      aria-disabled={disabled || undefined}
      aria-busy={busy || undefined}
      tabIndex={active ? 0 : -1}
      style={indent(level)}
      className={cx(
        rowBox,
        selected &&
          !disabled &&
          "bg-ui-brand-muted font-ui-medium text-ui-brand-text forced-colors:not-focus-visible:outline forced-colors:not-focus-visible:-outline-offset-1",
        disabled ? "text-ui-text-disabled" : !selected && "text-ui-text-primary",
      )}
    >
      <span data-arrow="" className={cx("flex size-5 shrink-0 items-center justify-center", aside)}>
        {expandable && <Arrow size={16} />}
      </span>
      {check && (
        <CheckMark checked={check === "on"} indeterminate={check === "mixed"} disabled={disabled} />
      )}
      {Icon && (
        <Icon
          size={16}
          className={cx("shrink-0", selected && !disabled ? "text-ui-brand-text" : aside)}
        />
      )}
      <span id={`${id}-label`} title={label} className="min-w-0 flex-1 truncate pr-1">
        {label}
      </span>
      {count !== undefined && (
        <span
          id={`${id}-count`}
          className="shrink-0 font-ui-number text-ui-xs font-ui-regular text-ui-text-tertiary"
        >
          {count.toLocaleString("en-US")}
        </span>
      )}
      {actions && (
        <span
          data-actions=""
          className={cx(
            "flex shrink-0 items-center opacity-0 transition-opacity duration-ui-fast group-focus-within/node:opacity-100 group-hover/node:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:opacity-100",
            // 别的行藏起来的操作不占 Tab
            !active && "invisible group-hover/node:visible pointer-coarse:visible",
          )}
        >
          {actions}
        </span>
      )}
    </div>
  );
}

/** 正在读取下级，或者没有读出来 */
function LoadRow({
  id,
  stop,
  level,
  failed,
  texts: [loading, failure, retry],
  active,
  pointed,
}: StopProps & {
  level: number;
  failed: boolean;
  texts: readonly [loading: string, failed: string, retry: string];
}) {
  const place = indent(level);
  if (!failed)
    return (
      <div
        role="none"
        style={place}
        className="flex h-8 shrink-0 items-center gap-2 pr-2 text-ui-xs text-ui-text-secondary"
      >
        <Spinner tone="neutral" size={16} className="ml-0.5" />
        <span role="status">{loading}</span>
      </div>
    );
  return (
    <div
      id={id}
      data-stop={stop}
      data-pointed={pointed || undefined}
      role="treeitem"
      aria-level={level + 1}
      aria-label={`${failure}，${retry}`}
      tabIndex={active ? 0 : -1}
      style={place}
      className={cx(rowBox, "text-ui-xs text-ui-text-secondary")}
    >
      <span className="pl-0.5">{failure}</span>
      <span className="font-ui-medium text-ui-brand-text">{retry}</span>
    </div>
  );
}
