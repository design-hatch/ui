// 审批的结果和走到哪一步，不依赖界面，测试直接加载。时间都写成 2026-12-23 14:30

/** 拒绝以后退回到哪里 */
export type RejectTo = "applicant" | "end";
export type Rejection = { reason: string; to: RejectTo };

/** 同意，或者带着原因拒绝 */
export type Decision = { passed: true } | ({ passed: false } & Rejection);

/** 怎么处理的，谁在什么时候处理的 */
export type Decided = Decision & { by: string; at: string };

/** 写在按钮、标签和提示里的两个字 */
export const verbOf = ({ passed }: Pick<Decision, "passed">) => (passed ? "同意" : "拒绝");

/** 走到哪一步。current 等于步数时全部完成；error 是停在这一步、走不下去了 */
export type Progress = {
  steps: readonly { title: string; description: string }[];
  current: number;
  error: boolean;
};

/** 三步：提交、主管审批、财务确认。同意以后等财务，拒绝就停在主管这一步 */
export function progressOf(
  {
    by,
    submitted,
    due,
    decided,
  }: {
    /** 谁提交的 */
    by: string;
    submitted: string;
    /** 最晚什么时候处理 */
    due?: string;
    /** 处理过才有 */
    decided?: Decided;
  },
  now: string,
): Progress {
  const waiting = due ? `等你处理，${leftText(due, now)}` : "等你处理";
  const [handled, after] = !decided
    ? [waiting, "主管通过后开始"]
    : decided.passed
      ? [`${decided.by}同意 · ${stamp(decided.at)}`, "等财务部处理"]
      : [
          `${decided.by}拒绝 · ${stamp(decided.at)}`,
          decided.to === "end" ? "流程已经结束" : `${by}重新提交后开始`,
        ];
  return {
    steps: [
      { title: "提交申请", description: `${by} · ${stamp(submitted)}` },
      { title: "主管审批", description: handled },
      { title: "财务确认", description: after },
    ],
    current: decided?.passed ? 2 : 1,
    error: decided?.passed === false,
  };
}

/** 2026-12-23 09:30 写成 12-23 09:30 */
const stamp = (time: string) => time.slice(5);

const minutesOf = (time: string) => Date.parse(`${time.replace(" ", "T")}:00Z`) / 60_000;

/** 离截止还有多久，只写最大的一个单位：还剩 6 小时、还剩 20 分钟、已超时 2 天 */
export function leftText(due: string, now: string): string {
  const minutes = minutesOf(due) - minutesOf(now);
  const long = Math.abs(minutes);
  const text =
    long < 60
      ? `${long} 分钟`
      : long < 1440
        ? `${Math.floor(long / 60)} 小时`
        : `${Math.floor(long / 1440)} 天`;
  if (minutes === 0) return "马上到期";
  return `${minutes > 0 ? "还剩" : "已超时"} ${text}`;
}

/** 处理完 id 这一条，接着看哪一条：往后找没处理的，到头了从前面找，没有了就是 undefined */
export function nextPending<Item extends { id: string; decided?: unknown }>(
  items: readonly Item[],
  id: string,
): Item | undefined {
  const at = items.findIndex((item) => item.id === id);
  return [...items.slice(at + 1), ...items.slice(0, Math.max(at, 0))].find((item) => !item.decided);
}
