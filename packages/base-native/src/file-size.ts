const UNITS = ["B", "KB", "MB", "GB"] as const;

/** 写成“2.4 MB”；传了 sent 就连已经传了多少一起写，例如“1.4 / 2.4 MB”。和手机自带的文件管理一样，满 1000 进一位 */
export function formatSize(bytes: number, sent?: number): string {
  let unit = 0;
  let scale = 1;
  while (bytes / scale >= 999.5 && unit < UNITS.length - 1) {
    scale *= 1000;
    unit += 1;
  }
  const digits = unit >= 2 && bytes / scale < 9.95 ? 1 : 0;
  const total = `${(bytes / scale).toFixed(digits)} ${UNITS[unit]}`;
  return sent === undefined ? total : `${(sent / scale).toFixed(digits)} / ${total}`;
}
