/* 选文件时写给用户看的话：限制、大小，和没有收下的原因。认格式、分出收下的在 @ui/base-web/file-check */

import { type FileRules, formatOf, type RejectReason, tokensOf } from "@ui/base-web/file-check";

/** 没有收下的文件和原因 */
export type RejectedFile = {
  file: File;
  reason: RejectReason;
  /** 写给用户看的，例如“文件超过 20 MB，压缩后再试” */
  message: string;
};

export type Noun = "文件" | "图片";

const KB = 1024;
const MB = KB * 1024;
const UNITS = [
  { name: "GB", bytes: MB * 1024 },
  { name: "MB", bytes: MB },
  { name: "KB", bytes: KB },
] as const;

const unitOf = (bytes: number) => UNITS.find((unit) => bytes >= unit.bytes) ?? UNITS[2];
/** KB 不带小数，大的单位留一位。不到 1 KB 的也写 1 */
const inUnit = (bytes: number, unit: (typeof UNITS)[number]) =>
  unit.name === "KB"
    ? String(Math.max(bytes > 0 ? 1 : 0, Math.round(bytes / unit.bytes)))
    : String(Math.round((bytes / unit.bytes) * 10) / 10);

/** 文件大小，例如 2.4 MB */
export function formatSize(bytes: number): string {
  const unit = unitOf(bytes);
  return `${inUnit(bytes, unit)} ${unit.name}`;
}

/** 传了多少，例如 1.4 / 2.4 MB。两边用同一个单位 */
export function formatSent(bytes: number, percent: number): string {
  const unit = unitOf(bytes);
  return `${inUnit((bytes * percent) / 100, unit)} / ${formatSize(bytes)}`;
}

const GROUPS: Record<string, string> = {
  "image/*": "图片",
  "video/*": "视频",
  "audio/*": "音频",
  "text/*": "文本",
};

/** 格式的名字：.xlsx 写成 xlsx，image/png 写成 PNG */
function formatNames(accept?: string): string[] {
  const names = tokensOf(accept)
    .filter((token) => token !== "*/*" && token !== "*")
    .map((token) =>
      token.startsWith(".")
        ? token.slice(1)
        : (GROUPS[token] ?? formatOf(token)?.name ?? (token.split("/")[1] ?? token).toUpperCase()),
    );
  return [...new Set(names)];
}

/** 选之前写给用户看的限制，例如“支持 JPG、PNG，单张不超过 5 MB”。都没有限制时是空的 */
export function describeRules({ accept, maxMB }: FileRules, each = ""): string {
  const names = formatNames(accept);
  return [
    names.length > 0 && `支持 ${names.join("、")}`,
    maxMB !== undefined && `${each}不超过 ${maxMB} MB`,
  ]
    .filter(Boolean)
    .join("，");
}

/** “xlsx 和 csv”“JPG、PNG 和 GIF” */
const join = (names: string[]) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join("、")} 和 ${names.at(-1)}`;

export type RejectMessageParams = FileRules & {
  noun?: Noun;
  /** 超出个数时说的话，例如“最多 9 张” */
  full?: string;
};

/** 一个文件为什么没有收下，写怎么改 */
export function rejectMessage(
  reason: RejectReason,
  { accept, maxMB, noun = "文件", full = `已经放满，不能再加${noun}` }: RejectMessageParams,
): string {
  const messages: Record<RejectReason, string> = {
    folder: "不能上传文件夹，请先压缩成一个文件",
    type: `只支持 ${join(formatNames(accept))}，请换${noun === "图片" ? "一张图片" : "一个文件"}`,
    size: `${noun}超过 ${maxMB} MB，压缩后再试`,
    count: full,
  };
  return messages[reason];
}

/** 把没有收下的写成一句话。picked 是这一次一共选了几个：只选了一个时不用再说是哪个 */
export function explainRejected(
  rejected: readonly RejectedFile[],
  picked: number,
): string | undefined {
  const [first] = rejected;
  if (!first) return undefined;
  if (picked === 1) return first.message;
  const reasons = [...new Set(rejected.map(({ message }) => message))].join("；");
  return rejected.length === 1
    ? `“${first.file.name}”没有加上：${reasons}`
    : `${rejected.length} 个没有加上：${reasons}`;
}
