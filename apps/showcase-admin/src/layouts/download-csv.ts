import { type Cell, toCsv } from "./csv.ts";

/** 让浏览器下载一个 CSV，不经过接口 */
export function downloadCsv(name: string, rows: readonly (readonly Cell[])[]) {
  const href = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = href;
  link.download = `${name}.csv`;
  link.click();
  // 马上收回的话，有的浏览器还没开始读
  setTimeout(() => URL.revokeObjectURL(href), 10_000);
}
