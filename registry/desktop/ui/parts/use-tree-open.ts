"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  findTreeNode,
  flattenNodes,
  parentsOf,
  type TreeNode,
} from "@/components/ui/parts/tree-data";

export type TreeOpen = {
  nodes: readonly TreeNode[];
  /** 展开着哪些。不传就由组件自己管 */
  expanded?: ReadonlySet<string>;
  /** 一开始展开哪些。不传时展开到已选的那一项 */
  defaultExpanded?: Iterable<string>;
  onExpandedChange?: (expanded: ReadonlySet<string>) => void;
  /**
   * 展开 lazy 的一项时调用。读到以后由页面把 children 放进 nodes，再让 Promise 完成；
   * 让 Promise 失败，这一项会收回去，写上没有加载出来，再展开一次就重试
   */
  onLoad?: (key: string) => Promise<unknown>;
};

const NONE: ReadonlySet<string> = new Set();
/** 读完以后，等页面把 children 放进来最多等这么久，单位毫秒：有的页面要晚一拍才更新 */
const ARRIVE = 1000;

const without = (keys: ReadonlySet<string>, key: string) => {
  const next = new Set(keys);
  next.delete(key);
  return next;
};

/** 树展开着哪些、看得到哪些行，还有下级用到时才读 */
export function useTreeOpen(
  { nodes, expanded: controlled, defaultExpanded, onExpandedChange, onLoad }: TreeOpen,
  selected: ReadonlySet<string>,
) {
  const [own, setOwn] = useState<ReadonlySet<string>>(
    () => new Set(defaultExpanded ?? parentsOf(nodes, selected)),
  );
  const expanded = controlled ?? own;
  const rows = useMemo(() => flattenNodes(nodes, expanded), [nodes, expanded]);

  const [loading, setLoading] = useState(NONE);
  const [failed, setFailed] = useState(NONE);
  /** 正在读的，和读的时候用的那个 Promise：外面换了数据又重新读时，旧的结果不算 */
  const running = useRef(new Map<string, Promise<unknown>>());

  // 数据晚到：第一次有内容时再展开到已选的那一项
  const [filled, setFilled] = useState(nodes.length > 0);
  if (!filled && nodes.length > 0) {
    setFilled(true);
    if (!defaultExpanded) setOwn(new Set(parentsOf(nodes, selected)));
  }

  const change = (next: ReadonlySet<string>) => {
    // 几个一起读失败时，后一个要接着前一个的结果改，等不到重画
    latest.current.expanded = next;
    setOwn(next);
    onExpandedChange?.(next);
  };
  const latest = useRef({ expanded, change });
  useLayoutEffect(() => {
    latest.current = { expanded, change };
  });

  const toggle = (key: string, open: boolean) => {
    const { expanded: now, change: set } = latest.current;
    if (now.has(key) === open) return;
    set(open ? new Set(now).add(key) : without(now, key));
  };

  // 展开了又还没读到的去读，一开始就展开着的也算
  const waiting = rows.filter(({ node, expanded: open }) => open && !node.children);
  useEffect(() => {
    // 放进来了就是读完了，不等 Promise
    for (const key of running.current.keys())
      if (findTreeNode(nodes, key)?.node.children) {
        running.current.delete(key);
        setLoading((last) => without(last, key));
      }
    // 下级从别处到了、这一项没有了，都不再算没读到
    if (failed.size > 0)
      setFailed((last) => {
        const left = [...last].filter((key) => {
          const found = findTreeNode(nodes, key);
          return found && !found.node.children;
        });
        return left.length < last.size ? new Set(left) : last;
      });
    if (!onLoad) return;
    for (const { node } of waiting) {
      const { key } = node;
      if (running.current.has(key)) continue;
      // 页面没写成 async、直接抛错的，也算没读到
      const load = Promise.resolve(key).then(onLoad);
      running.current.set(key, load);
      setLoading((last) => new Set(last).add(key));
      setFailed((last) => (last.has(key) ? without(last, key) : last));
      const fail = () => {
        if (running.current.get(key) !== load) return;
        running.current.delete(key);
        setLoading((last) => without(last, key));
        const { expanded: now, change: set } = latest.current;
        // 等的时候人已经收起来了的，不用说
        if (!now.has(key)) return;
        setFailed((last) => new Set(last).add(key));
        set(without(now, key));
      };
      // 读完了却一直没有放进来，和没读到一样，不然会一直转
      load.then(() => setTimeout(fail, ARRIVE), fail);
    }
  });
  // 离开以后，没读完的不再管
  useEffect(() => {
    const map = running.current;
    return () => map.clear();
  }, []);

  return { rows, expanded, toggle, loading, failed };
}
