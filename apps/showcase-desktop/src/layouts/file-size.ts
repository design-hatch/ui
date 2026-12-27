export const KB = 1024;
export const MB = KB * 1024;
const GB = MB * 1024;

/** 文件大小，例如 86 KB、2.4 MB。KB 不带小数，大的留一位，和传输面板里写的一样 */
export function fileSize(bytes: number): string {
  if (bytes < MB) return `${bytes > 0 ? Math.max(1, Math.round(bytes / KB)) : 0} KB`;
  const [unit, name] = bytes < GB ? [MB, "MB"] : [GB, "GB"];
  return `${Math.round((bytes / unit) * 10) / 10} ${name}`;
}
