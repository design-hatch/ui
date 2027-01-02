/* 点选、拖进来和粘贴的文件收不收，由基础库判断；这里只写给用户看的话 */

import {
  checkFiles as check,
  type FileRules,
  formatOf,
  type RejectReason,
  tokensOf,
} from "@ui/base-web/file-check";

/** 没有收下的文件和原因 */
export type RejectedFile = {
  file: File;
  reason: RejectReason;
  /** 写给用户看的，例如“单个不能超过 50 MB” */
  message: string;
};

const KINDS: Record<string, string> = {
  "image/*": "图片",
  "video/*": "视频",
  "audio/*": "音频",
  "text/*": "文本",
};

const nameOf = (token: string) =>
  KINDS[token] ??
  formatOf(token)?.name ??
  (token.startsWith(".") ? token.slice(1) : (token.split("/")[1] ?? token)).toUpperCase();

/** 格式的名字，例如 PDF、PNG、图片 */
export const formatNames = (accept?: string): string[] => [
  ...new Set(
    tokensOf(accept)
      .filter((token) => !token.startsWith("*"))
      .map(nameOf),
  ),
];

/** 中文和英文之间空一格，中文和中文之间不空 */
const withNames = (verb: string, accept?: string) => {
  const names = formatNames(accept).join("、");
  return /^\p{Script=Han}/u.test(names) ? verb + names : `${verb} ${names}`;
};

/** 选之前写给用户看的，例如“支持 PDF、PNG、JPG，单个不超过 50 MB”。没有限制时是空的 */
export function describeRules({ accept, maxMB }: FileRules): string {
  const names = formatNames(accept);
  return [
    names.length > 0 && withNames("支持", accept),
    maxMB !== undefined && `单个不超过 ${maxMB} MB`,
  ]
    .filter(Boolean)
    .join("，");
}

const messageOf = (reason: RejectReason, { accept, maxMB }: FileRules) =>
  ({
    folder: "不能添加文件夹",
    type: withNames("只支持", accept),
    size: `单个不能超过 ${maxMB} MB`,
    count: "一次只能选一个",
  })[reason];

export type CheckFilesParams = FileRules & {
  /** 一次能不能放几个 */
  multiple?: boolean;
  /** 拖进来的文件夹的名字 */
  folders?: ReadonlySet<string>;
};

/** 分出收下的和没有收下的，没收下的写上原因 */
export function checkFiles(
  files: readonly File[],
  { multiple = true, ...rules }: CheckFilesParams,
): { accepted: File[]; rejected: RejectedFile[] } {
  const { accepted, rejected } = check(files, { ...rules, room: multiple ? undefined : 1 });
  return {
    accepted,
    rejected: rejected.map(({ file, reason }) => ({
      file,
      reason,
      message: messageOf(reason, rules),
    })),
  };
}

/** 没有收下的写成标题和原因。picked 是这一次一共有几个 */
export function explainRejected(
  rejected: readonly RejectedFile[],
  picked: number,
): { title: string; reason: string } | undefined {
  const [first] = rejected;
  if (!first) return undefined;
  const kinds = new Set(rejected.map(({ reason }) => reason));
  const reason = [...new Set(rejected.map(({ message }) => message))].join("；");
  if (rejected.length === picked && kinds.size === 1) return { title: ALL[first.reason], reason };
  return {
    title:
      rejected.length === 1 ? `“${first.file.name}”没有加上` : `${rejected.length} 个文件没有加上`,
    reason,
  };
}

/** 一个都没收下，又是同一个原因 */
const ALL: Record<RejectReason, string> = {
  folder: "不支持文件夹",
  type: "不支持这种文件",
  size: "文件太大",
  count: "一次只能选一个",
};
