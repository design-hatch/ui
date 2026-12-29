export const KB = 1024;
export const MB = KB * 1024;
const GB = MB * 1024;

const tenth = (value: number) => Math.round(value * 10) / 10;

/**
 * 文件大小，例如 86 KB、2.4 MB。KB 不带小数，大的留一位，和传输面板里写的一样。
 * 单位看四舍五入以后的数：差一点到 1 MB 的写 1 MB，不写 1024 KB
 */
export function fileSize(bytes: number): string {
  const small = bytes > 0 ? Math.max(1, Math.round(bytes / KB)) : 0;
  if (small < 1024) return `${small} KB`;
  const middle = tenth(bytes / MB);
  return middle < 1024 ? `${middle} MB` : `${tenth(bytes / GB)} GB`;
}
