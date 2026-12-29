const MB = 1024 * 1024;
const megabytes = (bytes: number) => {
  const size = bytes / MB;
  return size < 10 ? size.toFixed(1) : String(Math.round(size));
};

/** 还要多久。一分钟以上只说分钟，不跟着一秒一秒跳 */
export function timeLeft(seconds: number): string {
  if (Math.ceil(seconds) < 60) return `剩余 ${Math.max(1, Math.ceil(seconds))} 秒`;
  return `剩余 ${Math.ceil(seconds / 60)} 分钟`;
}

/**
 * 例如“46 / 77 MB，剩余 12 秒”。total 是一共多大，服务器没说时不传，只写“已下载 46 MB”。
 * speed 是每秒多少字节，还不知道时不写剩余时间
 */
export function downloadText(loaded: number, total?: number, speed?: number): string {
  if (!total) return `已下载 ${megabytes(loaded)} MB`;
  const sizes = `${megabytes(loaded)} / ${megabytes(total)} MB`;
  return speed && loaded < total ? `${sizes}，${timeLeft((total - loaded) / speed)}` : sizes;
}
