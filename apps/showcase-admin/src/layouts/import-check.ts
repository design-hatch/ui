import { parseCsv } from "./csv.ts";
import { emailError } from "./email.ts";

// 导入成员怎么检查，不依赖界面，测试直接加载这个文件。界面在 import-members.tsx

/** 文件里的一行，还没检查过 */
export type ImportRow = {
  /** 在文件里是第几行。第 1 行是表头，所以从 2 开始 */
  line: number;
  name: string;
  email: string;
  department: string;
  role: string;
};

/** 遇到已经是成员的邮箱：跳过，或用新数据覆盖 */
export type Duplicates = "skip" | "replace";

export type ImportScope = {
  /** 现在有哪些部门和角色，写的名称要和它们一样 */
  departments: readonly string[];
  roles: readonly string[];
  /** 已经是成员的邮箱 */
  existing: readonly string[];
};

/** 检查过的一行：导入、跳过、有问题三选一 */
export type CheckedRow = ImportRow &
  (
    | { result: "add" | "replace" | "skip"; reason?: undefined }
    | { result: "wrong"; /** 哪里不对 */ reason: string }
  );

export const IMPORT_HEAD = ["姓名", "邮箱", "部门", "角色"] as const;
export const MAX_ROWS = 5000;

const same = (email: string) => email.trim().toLowerCase();

/** 一行里先发现的那个问题。没有问题时是 undefined */
function problemOf(
  { name, email, department, role }: ImportRow,
  { departments, roles }: ImportScope,
  /** 同一个邮箱前面写在第几行 */
  before: number | undefined,
): string | undefined {
  if (!name.trim()) return "姓名为空";
  if (!email.trim()) return "邮箱为空";
  if (emailError(email)) return "邮箱格式不对";
  if (before !== undefined) return `邮箱和第 ${before} 行重复`;
  if (!department.trim()) return "部门为空";
  if (!departments.includes(department.trim())) return `没有“${department.trim()}”这个部门`;
  if (!role.trim()) return "角色为空";
  if (!roles.includes(role.trim())) return `没有“${role.trim()}”这个角色`;
  return undefined;
}

/** 逐行检查。文件里自己重复的邮箱分不清该用哪一行，算有问题；和现有成员重复的按 duplicates 处理 */
export function checkRows(
  rows: readonly ImportRow[],
  scope: ImportScope,
  duplicates: Duplicates,
): CheckedRow[] {
  const existing = new Set(scope.existing.map(same));
  const seen = new Map<string, number>();
  return rows.map((row) => {
    const email = same(row.email);
    const reason = problemOf(row, scope, seen.get(email));
    if (email && !seen.has(email)) seen.set(email, row.line);
    if (reason) return { ...row, result: "wrong", reason };
    return { ...row, result: existing.has(email) ? duplicates : "add" };
  });
}

/** 三种结果各多少行。imported 是会写进去的 */
export function countRows(rows: readonly CheckedRow[]) {
  const wrong = rows.filter(({ result }) => result === "wrong").length;
  const skipped = rows.filter(({ result }) => result === "skip").length;
  return { imported: rows.length - wrong - skipped, skipped, wrong };
}

/** 行数不对时写给用户看的，没问题时是 undefined */
export function rowsError(count: number): string | undefined {
  if (count === 0) return "文件里没有成员，按模板填好再传";
  if (count > MAX_ROWS)
    return `有 ${count.toLocaleString("en-US")} 行，超过 ${MAX_ROWS.toLocaleString("en-US")} 行，请拆成几个文件`;
  return undefined;
}

/** 按表头读一个 CSV。列的先后随意，多出来的列不管，空行跳过；缺了哪一列就说出来 */
export function readRows(text: string): { rows: ImportRow[] } | { error: string } {
  const [head = [], ...lines] = parseCsv(text);
  const titles = head.map((title) => title.trim());
  const missing = IMPORT_HEAD.filter((title) => !titles.includes(title));
  if (missing.length > 0) return { error: `表头缺少“${missing.join("、")}”，请对照模板修改` };
  const at = (title: (typeof IMPORT_HEAD)[number]) => titles.indexOf(title);
  const rows = lines.flatMap((cells, index) => {
    if (cells.every((cell) => !cell.trim())) return [];
    const read = (title: (typeof IMPORT_HEAD)[number]) => cells[at(title)]?.trim() ?? "";
    return {
      line: index + 2,
      name: read("姓名"),
      email: read("邮箱"),
      department: read("部门"),
      role: read("角色"),
    };
  });
  return { rows };
}
