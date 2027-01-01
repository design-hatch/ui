import type { ComponentType } from "react";

export type TransferState = "waiting" | "running" | "paused" | "done" | "error";

export type Transfer = {
  key: string;
  /** 带后缀的文件名，图标按后缀选 */
  name: string;
  state: TransferState;
  /** 传了多少字节 */
  loaded?: number;
  /** 一共多少字节 */
  total?: number;
  /** 不按字节算的，例如导出，直接给 0 到 100 */
  progress?: number;
  /** 大约还要几秒。算不出来就不传 */
  remaining?: number;
  /** 失败的原因，例如“网络中断” */
  error?: string;
  /** 说明整句自己写，替换按字节数写出来的，例如“第 3 页，共 12 页” */
  detail?: string;
  /** 不按后缀选图标时传 */
  icon?: ComponentType<{ size?: number | string; className?: string }>;
};

// 传输的文字和数字，不碰界面，测试直接加载这个文件

const KB = 1024;
const MB = KB * 1024;
const UNITS = [
  { name: "GB", bytes: MB * 1024 },
  { name: "MB", bytes: MB },
  { name: "KB", bytes: KB },
] as const;

const known = (value: number | undefined): value is number =>
  value !== undefined && Number.isFinite(value) && value >= 0;

/** KB 不带小数，大的单位留一位。不到 1 KB 的也写 1 */
const inUnit = (bytes: number, unit: (typeof UNITS)[number]) =>
  unit.name === "KB"
    ? String(Math.max(bytes > 0 ? 1 : 0, Math.round(bytes / unit.bytes)))
    : String(Math.round((bytes / unit.bytes) * 10) / 10);

const unitOf = (bytes: number) => UNITS.find((unit) => bytes >= unit.bytes) ?? UNITS[2];

/** 文件大小，例如 2.4 MB */
export function sizeText(bytes: number): string {
  const unit = unitOf(bytes);
  return `${inUnit(bytes, unit)} ${unit.name}`;
}

/** 还要多久，例如“剩余 8 秒”。往上取整，不会写剩余 0 秒 */
export function leftText(seconds: number): string {
  const s = Math.max(1, Math.ceil(seconds));
  if (s < 60) return `剩余 ${s} 秒`;
  if (s < 3600) return `剩余 ${Math.ceil(s / 60)} 分钟`;
  return `剩余 ${Math.ceil(s / 3600)} 小时`;
}

/** 到百分之几，算不出来是 null */
export function progressOf({ loaded, total, progress }: Transfer): number | null {
  if (known(progress)) return Math.min(100, progress);
  if (!known(loaded) || !known(total) || total === 0) return null;
  return Math.min(100, (loaded / total) * 100);
}

/** 传了多少，例如“12.4 / 32 MB”，两边用同一个单位 */
function sentText(transfer: Transfer): string {
  const { loaded, total } = transfer;
  if (known(loaded) && known(total)) {
    const unit = unitOf(total);
    // 接口给的大小偶尔不准，传的比总数多时不写出来
    return `${inUnit(Math.min(loaded, total), unit)} / ${sizeText(total)}`;
  }
  if (known(loaded)) return sizeText(loaded);
  const percent = progressOf(transfer);
  return percent === null ? "" : `${Math.min(99, Math.round(percent))}%`;
}

const join = (...parts: string[]) => parts.filter(Boolean).join("，");

/** 名称下面的那一行 */
export function transferText(transfer: Transfer, verb: string): string {
  const { state, loaded, total, remaining, error, detail } = transfer;
  if (detail !== undefined) return detail;
  switch (state) {
    case "waiting":
      return "等待中";
    case "running":
      return join(sentText(transfer) || `正在${verb}`, known(remaining) ? leftText(remaining) : "");
    case "paused":
      return join("已暂停", sentText(transfer));
    case "done":
      return join("已完成", known(total) ? sizeText(total) : "");
    case "error":
      return join(
        error ?? `${verb}失败`,
        known(loaded) && loaded > 0 ? `已传 ${sizeText(loaded)}` : "",
      );
  }
}

export type TransferSummary = {
  title: string;
  /** 每一项都结束了，不管成没成 */
  over: boolean;
  /** 都成了，可以自己收起来 */
  succeeded: boolean;
};

/** 标题：还有没传完的先写它，都结束了写结果。verb 是“上传”“下载”“导出” */
export function summarize(transfers: readonly Transfer[], verb: string): TransferSummary {
  const count = (state: TransferState) => transfers.filter((item) => item.state === state).length;
  const running = count("running");
  const waiting = count("waiting");
  const paused = count("paused");
  const failed = count("error");
  const done = count("done");
  const all = transfers.length;
  const over = running + waiting + paused === 0;
  const now =
    running > 0
      ? `正在${verb} ${running} 个`
      : waiting > 0
        ? `${waiting} 个等待${verb}`
        : `已暂停 ${paused} 个`;
  return {
    over,
    succeeded: all > 0 && done === all,
    title: over
      ? join(done > 0 ? `${done} 个已完成` : "", failed > 0 ? `${failed} 个失败` : "") ||
        `没有正在${verb}的`
      : // 正在传的就是全部时，不用再说一遍共几个
        join(now, all > 1 ? `共 ${all} 个` : "", failed > 0 ? `${failed} 个失败` : ""),
  };
}

/** 对全部能做的四件事，各对哪几项有用。一项都没有的不用给 */
export function bulkKeys(transfers: readonly Transfer[]) {
  const keysOf = (...states: TransferState[]) =>
    transfers.filter(({ state }) => states.includes(state)).map(({ key }) => key);
  return {
    // 排队的也停，不然停下一个，后面的马上顶上来接着传
    pause: keysOf("waiting", "running"),
    resume: keysOf("paused"),
    retry: keysOf("error"),
    // 失败的不算正在进行，不用取消，一项一项点叉去掉
    cancel: keysOf("waiting", "running", "paused"),
  };
}
