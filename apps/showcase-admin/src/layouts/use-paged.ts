import { useState } from "react";

/** 一次取一页。query 是现在的条件，变了就回到第 1 页；删到最后一页空了，停在新的最后一页 */
export function usePaged<Row>(rows: readonly Row[], query = "", firstSize = 20) {
  const [at, setAt] = useState({ page: 1, query });
  const [pageSize, setPageSize] = useState(firstSize);
  // 换回原来的条件也算变了，不停在上次的页码
  if (at.query !== query) setAt({ page: 1, query });
  const last = Math.max(1, Math.ceil(rows.length / pageSize));
  const page = Math.min(at.page, last);
  const setPage = (next: number) => setAt({ page: next, query });
  return {
    page,
    pageSize,
    setPage,
    setPageSize: (next: number) => {
      setPageSize(next);
      setPage(1);
    },
    /** 刚在末尾加了几条，加完一共 total 条：去掉条件，翻到最后一页 */
    showLast: (total: number, cleared: string) =>
      setAt({ page: Math.max(1, Math.ceil(total / pageSize)), query: cleared }),
    /** 这一页的 */
    shown: rows.slice((page - 1) * pageSize, page * pageSize),
    /** 变了就该滚回最上面 */
    scrollKey: JSON.stringify([page, pageSize, query]),
  };
}
