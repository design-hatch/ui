// 读写 CSV，不依赖界面，测试直接加载这个文件。下载在 download-csv.ts

export type Cell = string | number | null | undefined;

/** 表格软件会把这几个字符开头的内容当成公式去算，别人填的内容就能借它执行 */
const FORMULA = /^[=+\-@\t\r]/;

const toCell = (value: Cell): string => {
  const text = String(value ?? "");
  // 自己算出来的数字不用防，负数照样写
  const safe = typeof value === "string" && FORMULA.test(text) ? `'${text}` : text;
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

/** 写成 CSV。第一行是表头；开头的 BOM 让 Excel 按 UTF-8 打开，中文才不乱码 */
export const toCsv = (rows: readonly (readonly Cell[])[]): string =>
  `\uFEFF${rows.map((row) => row.map(toCell).join(",")).join("\r\n")}\r\n`;

/** 把文件读成文字。中文 Windows 的 Excel 直接存的 CSV 不是 UTF-8，读不通时按国标再读一遍 */
export function decodeCsv(bytes: ArrayBuffer): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("gb18030").decode(bytes);
  }
}

/** 读 CSV。引号里的逗号和换行算内容；写的时候为了防公式加的单引号会去掉 */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const endCell = () => {
    row.push(/^'[=+\-@\t\r]/.test(cell) ? cell.slice(1) : cell);
    cell = "";
  };
  const endRow = () => {
    endCell();
    rows.push(row);
    row = [];
  };
  const source = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  for (let at = 0; at < source.length; at += 1) {
    const letter = source[at] as string;
    if (quoted) {
      if (letter !== '"') cell += letter;
      else if (source[at + 1] === '"') {
        cell += letter;
        at += 1;
      } else quoted = false;
    } else if (letter === '"' && cell === "") quoted = true;
    else if (letter === ",") endCell();
    else if (letter === "\n") endRow();
    else cell += letter;
  }
  if (cell !== "" || row.length > 0) endRow();
  return rows;
}
