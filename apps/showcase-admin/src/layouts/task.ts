import type { StatusDotTone } from "@/components/ui/status-dot";
import type { TagTone } from "@/components/ui/tag";

/** 看板的一列 */
export type Stage = {
  id: string;
  title: string;
  tone: StatusDotTone;
  /** 到这一列就算做完了，过了截止日期也不标红 */
  done?: boolean;
};

export const KIND_TONES = {
  方案: "neutral",
  场地: "brand",
  物料: "neutral",
  设计: "brand",
  财务: "success",
} as const satisfies Record<string, TagTone>;
export type TaskKind = keyof typeof KIND_TONES;

export type Task = {
  /** 编号，例如 HD-101 */
  id: string;
  name: string;
  /** 在哪一列，值是 Stage 的 id */
  stage: string;
  kind: TaskKind;
  /** 优先处理 */
  urgent?: boolean;
  owner: string;
  /** 截止日期，写成 2026-12-28 */
  due: string;
  /** 附件有几个 */
  files: number;
};

/** 对话框里能填的几项 */
export type TaskBrief = Pick<Task, "name" | "stage" | "kind" | "owner" | "due"> & {
  urgent: boolean;
};

/** 过了截止日期还没做完 */
export const isLate = ({ due, stage }: Task, stages: readonly Stage[], today: string) =>
  due < today && !stages.find(({ id }) => id === stage)?.done;

/** 今年的写 12-28，别的年份带上年 */
export const dueText = (due: string, today: string) =>
  due.slice(0, 4) === today.slice(0, 4) ? due.slice(5) : due;
