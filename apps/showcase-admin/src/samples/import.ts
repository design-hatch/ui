import { decodeCsv } from "../layouts/csv.ts";
import { type ImportRow, type ImportScope, readRows } from "../layouts/import-check.ts";
import type { ImportFile, ReadFile } from "../layouts/use-import-file";
import { nameAt } from "./names";

// 导入成员用的。检查结果不写在这里，由页面自己算

const DEPARTMENTS = ["产品部", "运营部", "市场部", "采购部", "财务部", "行政部", "人事部"];
const ROLES = ["管理员", "编辑者", "查看者", "财务", "审核员"];

export const IMPORT_SCOPE: ImportScope = {
  departments: DEPARTMENTS,
  roles: ROLES,
  // 名单里没有这几位，所以设计稿的 1,268 行对得上。传一个写着他们的 CSV，就能看到跳过和覆盖
  existing: ["zhangsan", "lisi", "wangwu", "zhaoliu", "sunqi", "zhouba", "wujiu", "zhengshi"].map(
    (name) => `${name}@example.com`,
  ),
};

type Seed = [name: string, email: string, department: string, role: string];

/** 设计稿画出来的：第 2 到 9 行，和第 18 行 */
const FIRST: readonly Seed[] = [
  ["陈一", "chenyi@example.com", "产品部", "编辑者"],
  ["刘二", "liuer@example", "运营部", "查看者"],
  ["黄三", "huangsan@example.com", "市场部", "编辑者"],
  ["林四", "linsi@example.com", "新媒体部", "查看者"],
  ["何五", "hewu@example.com", "财务部", "财务"],
  ["高六", "gaoliu@example.com", "采购部", "采购员"],
  ["罗七", "luoqi@example.com", "行政部", "查看者"],
  ["郭八", "guoba@example.com", "人事部", "编辑者"],
];
const WRONG: Readonly<Record<number, Partial<ImportRow>>> = {
  18: { name: "", email: "songjiu@example.com" },
  96: { email: "" },
  204: { department: "" },
  377: { email: "tangsan@@example" },
  512: { role: "组长" },
  640: { name: "" },
  808: { department: "法务部" },
  951: { role: "" },
  1190: { email: "caowu.example.com" },
};
const ROWS = 1280;

/** 一共 1,280 行、12 行有问题，每次一样 */
function makeRows(): ImportRow[] {
  const used = new Set(["songjiu@example.com", ...FIRST.map(([, email]) => email)]);
  let next = 0;
  const nobodyYet = () => {
    for (;;) {
      const { name, spelling } = nameAt(next);
      next += 1;
      const email = `${spelling}@example.com`;
      if (!used.has(email)) return { name, email };
    }
  };
  return Array.from({ length: ROWS }, (_, index) => {
    const line = index + 2;
    const seed = FIRST[index];
    if (seed) {
      const [name, email, department, role] = seed;
      return { line, name, email, department, role };
    }
    return {
      line,
      ...nobodyYet(),
      department: DEPARTMENTS[index % DEPARTMENTS.length] as string,
      role: index % 5 === 0 ? "编辑者" : "查看者",
      ...WRONG[line],
    };
  });
}

export const IMPORT_FILE: ImportFile = {
  name: "成员名单.xlsx",
  size: 2.4 * 1024 * 1024,
  rows: makeRows(),
};

/**
 * 假装上传：文件不会离开这台电脑。CSV 真的会读出来检查；
 * 读 xlsx 要靠接口，这里不管选了什么，都当作是设计稿的那 1,280 行
 */
export const fakeRead: ReadFile = async (file, { signal, onProgress }) => {
  for (let percent = 0; percent < 100 && !signal.aborted; percent += 9) {
    onProgress(percent);
    await new Promise((resolve) => setTimeout(resolve, 200));
    if (!navigator.onLine) return { error: "网络中断了，请重试" };
  }
  if (!file.name.toLowerCase().endsWith(".csv")) return { rows: IMPORT_FILE.rows };
  const read = readRows(decodeCsv(await file.arrayBuffer()));
  return "error" in read ? { ...read, final: true } : read;
};
