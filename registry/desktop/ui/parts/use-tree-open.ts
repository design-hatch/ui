"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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

  const change = (next: ReadonlySet<string>) => {
    setOwn(next);
    onExpandedChange?.(next);
  };
  const latest = useRef({ expanded, change, nodes });
  useEffect(() => {
    latest.current = { expanded, change, nodes };
  });

  const toggle = (key: string, open: boolean) => {
    const { expanded: now, change: set } = latest.current;
    if (now.has(key) === open) return;
    if (failed.has(key)) setFailed(without(failed, key));
    set(open ? new Set(now).add(key) : without(now, key));
  };

  // 展开了又还没读到的去读，一开始就展开着的也算
  const waiting = rows.filter(({ node, expanded: open }) => open && !node.children);
  useEffect(() => {
    if (!onLoad) return;
    for (const { node } of waiting) {
      const { key } = node;
      if (running.current.has(key)) continue;
      // 页面没写成 async、直接抛错的，也算没读到
      const load = Promise.resolve(key).then(onLoad);
      running.current.set(key, load);
      setLoading((last) => new Set(last).add(key));
      const finish = (ok: boolean) => {
        if (running.current.get(key) !== load) return;
        running.current.delete(key);
        setLoading((last) => without(last, key));
        const now = latest.current;
        // 读到了却没有放进 children，和没读到一样，不然会一直转
        const got = ok && findTreeNode(now.nodes, key)?.node.children !== undefined;
        if (got || !findTreeNode(now.nodes, key)) return;
        if (!now.expanded.has(key)) return;
        setFailed((last) => new Set(last).add(key));
        now.change(without(now.expanded, key));
      };
      load.then(
        // 等页面放进来的 children 画出来，再看有没有
        () => setTimeout(() => finish(true)),
        () => finish(false),
      );
    }
  });
  // 离开以后，没读完的不再管
  useEffect(() => {
    const map = running.current;
    return () => map.clear();
  }, []);

  return { rows, expanded, toggle, loading, failed };
}
