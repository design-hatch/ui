import type { DocumentItem, DocumentStatus } from "../layouts/documents";
import { KB, MB } from "../layouts/file-size";
import { PEOPLE } from "./people";

type Kind = DocumentItem["kind"];
/** 名称、类型、状态、负责人、最后修改、大小 */
type Row = [string, Kind, DocumentStatus, string, string, number];

/** 设计稿“主窗口_双栏”里看得见的 11 行 */
const DRAWN: readonly Row[] = [
  ["项目计划", "text", "已完成", "张三", "2026-12-23 14:30", 2.4 * MB],
  ["会议记录", "text", "进行中", "李四", "2026-12-23 09:12", 86 * KB],
  ["预算表", "sheet", "待审核", "王五", "2026-12-22 18:05", 1.1 * MB],
  ["封面图", "image", "已完成", "张三", "2026-12-21 11:40", 8.6 * MB],
  ["旧版说明", "text", "已过期", "赵六", "2026-12-18 16:20", 320 * KB],
  ["发布清单", "text", "进行中", "李四", "2026-12-17 10:12", 48 * KB],
  ["活动照片", "image", "已完成", "王五", "2026-12-16 15:30", 24 * MB],
  ["报名表", "sheet", "待审核", "赵六", "2026-12-15 09:45", 210 * KB],
  ["采访提纲", "text", "已完成", "张三", "2026-12-12 17:20", 36 * KB],
  ["季度汇报", "slides", "进行中", "李四", "2026-12-10 11:05", 5.2 * MB],
  ["使用说明", "text", "已完成", "王五", "2026-12-08 14:18", 96 * KB],
];

/** 名称、类型，最小和最大多少 */
const TOPICS: readonly [name: string, kind: Kind, least: number, most: number][] = [
  ["活动总结", "text", 40 * KB, 420 * KB],
  ["签到表", "sheet", 12 * KB, 90 * KB],
  ["宣传海报", "image", 2.4 * MB, 14 * MB],
  ["例会记录", "text", 24 * KB, 160 * KB],
  ["费用明细", "sheet", 30 * KB, 260 * KB],
  ["场地照片", "image", 3.2 * MB, 26 * MB],
  ["工作周报", "text", 18 * KB, 120 * KB],
  ["项目介绍", "slides", 2.6 * MB, 12 * MB],
  ["值班表", "sheet", 10 * KB, 60 * KB],
  ["常见问题", "text", 30 * KB, 200 * KB],
  ["物料清单", "sheet", 16 * KB, 140 * KB],
  ["培训课件", "slides", 3.4 * MB, 18 * MB],
  ["通知草稿", "text", 12 * KB, 80 * KB],
];

const TOTAL = 128;
const DAY = 86_400_000;

/** 其余的按固定的规律往前排，每次打开都一样。隔 17 份有一份没处理完，加上面 5 份正好 12 份 */
function older(index: number): Row {
  const [topic, kind, least, most] = TOPICS[index % TOPICS.length] as (typeof TOPICS)[number];
  // 从 12 月 7 日往前，隔两三天一份，都在今年里
  const at = Date.UTC(2026, 11, 7, 9 + ((index * 5) % 9), (index * 17) % 60);
  const modified = new Date(at - Math.floor(index * 2.6) * DAY).toISOString().slice(0, 16);
  const open = index % 17 === 3;
  return [
    `${Number(modified.slice(5, 7))} 月${topic}`,
    kind,
    open ? (index % 2 ? "进行中" : "待审核") : index % 6 === 5 ? "已过期" : "已完成",
    PEOPLE[(index * 3) % 4] as string,
    modified.replace("T", " "),
    least + (((index * 37) % 100) / 100) * (most - least),
  ];
}

/** 收件箱里的 128 份，新的在前 */
export const DOCUMENTS: readonly DocumentItem[] = [
  ...DRAWN,
  ...Array.from({ length: TOTAL - DRAWN.length }, (_, index) => older(index)),
].map(([name, kind, status, owner, modified, size], index) => ({
  id: `document-${index + 1}`,
  name,
  kind,
  status,
  owner,
  modified,
  size: Math.round(size),
}));
