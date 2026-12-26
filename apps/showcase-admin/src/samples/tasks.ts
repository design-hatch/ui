import { type Content, formatAmount } from "../layouts/content";
import type { Cell } from "../layouts/csv";
import { downloadCsv } from "../layouts/download-csv";
import type { ExportRequest } from "../layouts/export-dialog";
import { addTask, createTaskStore, isActive, restartTask, stepTasks } from "../layouts/task-store";
import type { TaskRecord } from "../layouts/task-store";
import { CONTENTS } from "./content";
import { ME } from "./content-sets";
import { sampleNow } from "./fake-request";

const DAY = "2026-12-";

/** 设计稿“数据_任务记录”画的 7 条。右下角先列前三个里的，顺序照“数据_任务进度” */
const SEEDS: readonly TaskRecord[] = [
  {
    id: "export",
    name: "导出报表",
    kind: "导出",
    state: "running",
    total: 1284,
    done: 820,
    by: "张三",
    started: `${DAY}23 14:28`,
  },
  {
    id: "files",
    name: "导出附件",
    kind: "导出",
    state: "waiting",
    total: 96,
    done: 0,
    by: "张三",
    started: `${DAY}23 14:29`,
  },
  {
    id: "import",
    name: "导入成员",
    kind: "导入",
    state: "error",
    total: 450,
    done: 36,
    reason: "第 36 行的日期格式不正确",
    by: "李四",
    started: `${DAY}23 14:20`,
  },
  {
    id: "quarter",
    name: "季度经营报表",
    kind: "导出",
    state: "success",
    total: 1260,
    done: 1260,
    by: "张三",
    started: `${DAY}22 16:20`,
  },
  {
    id: "suppliers",
    name: "供应商名单",
    kind: "导入",
    state: "success",
    total: 1280,
    done: 1280,
    by: "赵六",
    started: `${DAY}22 09:10`,
  },
  {
    id: "party",
    name: "年会物料清单",
    kind: "导出",
    state: "success",
    total: 48,
    done: 48,
    by: "周八",
    started: `${DAY}19 10:05`,
  },
  {
    id: "logs",
    name: "操作日志，12 月上旬",
    kind: "导出",
    state: "expired",
    total: 986,
    done: 986,
    by: "孙七",
    started: `${DAY}11 11:32`,
  },
];

/** 全部页面共用的一份，刷新后重新来过 */
export const TASKS = createTaskStore({
  tasks: SEEDS,
  listed: ["export", "import", "files"],
  open: false,
});

let timer: ReturnType<typeof setTimeout> | undefined;

/**
 * 假装在做：每半秒往前走一点，都做完就停。真的项目里由接口告诉做到哪了。
 * pause 是先等多久，打开时能看清设计稿画的数字
 */
export function runTasks(pause = 500) {
  clearTimeout(timer);
  const step = () => {
    TASKS.change((board) => stepTasks(board, 37));
    if (TASKS.read().tasks.some(isActive)) timer = setTimeout(step, 500);
    else timer = undefined;
  };
  timer = setTimeout(step, pause);
}
/** 已经在走的不打断 */
export const showTasks = () => timer === undefined && runTasks(4000);

/** 一种数据的各个字段怎么写进文件，值是字段的标题和取法 */
export type Reads<Row> = Readonly<Record<string, [title: string, read: (row: Row) => Cell]>>;

/** 按选好的字段排成表，第一行是表头 */
const sheetOf = <Row>(rows: readonly Row[], reads: Reads<Row>, fields: readonly string[]) => {
  const columns = fields.flatMap((field) => {
    const column = reads[field];
    return column ? [column] : [];
  });
  return [
    columns.map(([title]) => title),
    ...rows.map((row) => columns.map(([, read]) => read(row))),
  ];
};

const CONTENT: Reads<Content> = {
  id: ["编号", ({ id }) => id],
  name: ["名称", ({ name }) => name],
  status: ["状态", ({ status }) => status],
  kind: ["类型", ({ kind }) => kind],
  owner: ["负责人", ({ owner }) => owner],
  department: ["部门", ({ department }) => department],
  quantity: ["数量", ({ quantity }) => quantity],
  amount: ["金额", ({ amount }) => formatAmount(amount)],
  progress: ["完成度", ({ progress }) => `${progress}%`],
  updated: ["更新时间", ({ updated }) => updated],
  created: ["创建时间", ({ created }) => created],
  remark: ["备注", ({ remark }) => remark],
};
const USUAL = ["name", "status", "owner", "department", "amount", "updated"];

let made = 0;
/** 每个任务做好以后下载什么 */
const FILES = new Map<string, () => readonly (readonly Cell[])[]>();

function start(name: string, count: number, file: () => readonly (readonly Cell[])[]) {
  made += 1;
  const id = `new-${made}`;
  FILES.set(id, file);
  TASKS.change((board) =>
    addTask(board, {
      id,
      name,
      kind: "导出",
      total: count,
      by: ME,
      started: sampleNow("14:30"),
    }),
  );
  runTasks();
}

/** 导出内容。对话框只告诉有多少条，文件里就从头取这么多 */
export const startExport = (name: string, { fields, count }: ExportRequest) =>
  start(name, count, () => sheetOf(CONTENTS.slice(0, count), CONTENT, fields));

/** 导出别的数据，rows 就是要导出的那些 */
export const startExportOf = <Row>(
  name: string,
  { fields }: ExportRequest,
  rows: readonly Row[],
  reads: Reads<Row>,
) => start(name, rows.length, () => sheetOf(rows, reads, fields));

export function restart({ id }: TaskRecord) {
  TASKS.change((board) => restartTask(board, id, { by: ME, started: sampleNow("14:30") }));
  runTasks();
}

/** 示例没有接口，文件在浏览器里现写，选了 xlsx 也写成 CSV。原来就有的几个都写内容列表里的数据 */
export const downloadTask = ({ id, name, total }: TaskRecord) =>
  downloadCsv(name, FILES.get(id)?.() ?? sheetOf(CONTENTS.slice(0, total), CONTENT, USUAL));
