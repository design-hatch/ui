/** 把 0 到 1 的进度变成一来一回：0 → 1 → 0。在界面线程上调用，用来验证别的文件和别的包能调用包里的 worklet */
export function wave(progress: number): number {
  "worklet";
  return Math.sin(progress * Math.PI);
}
