// 操作日志的数据和筛选，不依赖界面，测试直接加载这个文件

export type LogAction = "新建" | "修改" | "删除" | "停用" | "导出" | "登录";
export const LOG_ACTIONS: readonly LogAction[] = ["新建", "修改", "删除", "停用", "导出", "登录"];

export type LogChange = {
  field: string;
  /** 改前和改后。新建的没有改前，删除的没有改后 */
  from?: string;
  to?: string;
};

export type LogEntry = {
  /** 编号，能搜 */
  id: string;
  /** 精确到秒，写成 2026-12-23 14:30:12 */
  time: string;
  /** 谁做的。自动执行的是“系统” */
  by: string;
  action: LogAction;
  /** 对什么做的，登录没有 */
  target?: string;
  /** 从哪里来：地址，后面写用的什么。自动执行的没有 */
  source?: { address: string; via: "网页" | "手机" | "接口" };
  /** 没成功时写原因 */
  failure?: string;
  changes?: readonly LogChange[];
};

export const sourceOf = ({ source }: LogEntry) =>
  source ? `${source.address} · ${source.via}` : "自动执行";

export type LogFilter = {
  keyword: string;
  /** 不限时是 ANY_LOG */
  by: string;
  action: string;
  /** 从哪天到哪天，两头都算。没有时是不限 */
  days: { from: string; to: string } | null;
};
export const ANY_LOG = "all";

export function matchesLog(entry: LogEntry, { keyword, by, action, days }: LogFilter): boolean {
  const day = entry.time.slice(0, 10);
  const text = keyword.trim().toLowerCase();
  return (
    (by === ANY_LOG || entry.by === by) &&
    (action === ANY_LOG || entry.action === action) &&
    (!days || (day >= days.from && day <= days.to)) &&
    (!text ||
      entry.id.toLowerCase().includes(text) ||
      (entry.target ?? "").toLowerCase().includes(text))
  );
}
