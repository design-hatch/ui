import type { Stage, Task } from "../layouts/task";

export const STAGES: readonly Stage[] = [
  { id: "todo", title: "待开始", tone: "neutral" },
  { id: "doing", title: "进行中", tone: "info" },
  { id: "review", title: "待验收", tone: "warning" },
  { id: "done", title: "已完成", tone: "success", done: true },
];

const task = (
  number: number,
  stage: string,
  kind: Task["kind"],
  name: string,
  due: string,
  files: number,
  owner: string,
): Task => ({ id: `HD-${number}`, stage, kind, name, due: `2026-${due}`, files, owner });

export const TASKS: readonly Task[] = [
  task(105, "todo", "场地", "确认活动场地和搭建时间", "12-28", 1, "张三"),
  task(108, "todo", "物料", "联系摄影师，确认报价和档期", "12-29", 0, "李四"),
  task(110, "todo", "物料", "准备现场签到表和指引牌", "12-30", 2, "王五"),
  {
    ...task(103, "doing", "设计", "整理活动素材，更新到共享目录", "12-25", 3, "张三"),
    urgent: true,
  },
  task(106, "doing", "设计", "邀请函设计稿和发送名单", "12-26", 2, "吴十"),
  task(107, "doing", "财务", "预算明细核对到每一项", "12-26", 1, "孙七"),
  task(104, "review", "设计", "活动页面文案和配图", "12-24", 5, "赵六"),
  task(109, "review", "场地", "嘉宾名单和座位安排", "12-24", 1, "周八"),
  task(101, "done", "方案", "确定活动主题和目标人数", "12-18", 2, "王五"),
  task(102, "done", "财务", "初版预算通过审批", "12-20", 1, "孙七"),
];

export const TASK_OWNERS = ["张三", "李四", "王五", "赵六", "孙七", "周八", "吴十"];
