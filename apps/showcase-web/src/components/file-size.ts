const KB = 1024;
const MB = KB * 1024;
const GB = MB * 1024;

/** 文件大小，例如 2.4 MB。KB 不带小数，不到 1 KB 的也写 1 */
export function formatSize(bytes: number): string {
  if (!(bytes > 0)) return "0 KB";
  // 差一点到 1 MB 的，四舍五入后不能写成 1024 KB
  if (Math.round(bytes / KB) < 1024) return `${Math.max(1, Math.round(bytes / KB))} KB`;
  const [size, unit] = Math.round((bytes / MB) * 10) / 10 < 1024 ? [MB, "MB"] : [GB, "GB"];
  return `${Math.round((bytes / Number(size)) * 10) / 10} ${unit}`;
}
