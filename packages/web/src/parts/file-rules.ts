// 写给访客看的限制和原因。收不收由 @ui/base-web/file-check 判断，和这里说的是同一套规则

import {
  type CheckFilesResult,
  type FileRules,
  FORMATS,
  formatOf,
  type RejectReason,
  tokensOf,
} from "@ui/base-web/file-check";

/** 一整类。application/* 这种说不出是什么的不写 */
const KINDS: Record<string, string> = {
  "image/*": "图片",
  "video/*": "视频",
  "audio/*": "音频",
  "text/*": "文本",
  "font/*": "字体",
};

/** 能选的格式的名字。什么都能选，或者有一种说不出名字时是空的：只写认得的几种，会让人以为别的都不行 */
export function formatNames(accept?: string): string[] {
  const tokens = tokensOf(accept);
  const formats = tokens.map((token) => formatOf(token));
  const names = tokens.map((token, index) => {
    const format = formats[index];
    if (!format) {
      // 没列在上面的，扩展名直接写；类型只写 application/wasm 这种短的，长长一串访客看不懂
      const short = /^\.(.+)$/.exec(token) ?? /^\w+\/(?:x-)?(\w{1,5})$/.exec(token);
      return KINDS[token] ?? short?.[1]?.toUpperCase();
    }
    const { name, family } = format;
    const whole = FORMATS.every((other) => other.family !== family || formats.includes(other));
    return family && whole ? family : name;
  });
  return names.every((name) => name !== undefined) ? [...new Set(names)] : [];
}

/** 中文和字母、数字之间空一格 */
const spaced = (text: string) =>
  text
    .replace(/(\p{Script=Han})([A-Za-z\d])/gu, "$1 $2")
    .replace(/([A-Za-z\d])(\p{Script=Han})/gu, "$1 $2");

/** 选之前写给访客看的限制，例如“支持 PDF、Word、图片，单个不超过 20 MB”。都没有限制时是空的 */
export function describeRules({ accept, maxMB }: FileRules, max?: number): string {
  const names = formatNames(accept);
  const limits = [
    names.length > 0 && `支持${names.join("、")}`,
    maxMB !== undefined && `单个不超过${maxMB} MB`,
    max !== undefined && max > 1 && `最多${max}个`,
  ];
  return spaced(limits.filter(Boolean).join("，"));
}

/** 没有收下的写清是哪个、为什么、怎么改。全都收下时是空的 */
export function explainRejected(
  rejected: CheckFilesResult<{ name: string }>["rejected"],
  { accept, maxMB, max = Infinity }: FileRules & { max?: number },
): string {
  const names = formatNames(accept);
  const choices = [names.slice(0, -1).join("、"), names.at(-1)].filter(Boolean).join("或");
  const reasons: Record<RejectReason, (which: string) => string> = {
    folder: (which) => `${which}是文件夹，请选里面的文件`,
    type: (which) => `${which}格式不支持，${choices ? spaced(`请换成${choices}`) : "请换一个文件"}`,
    size: (which) => `${which}超过 ${maxMB} MB，请压缩后再选`,
    count: (which) => `最多放 ${max} 个文件，${which}没有加上`,
  };
  return (["folder", "type", "size", "count"] as const)
    .flatMap((reason) => {
      const [first, ...others] = rejected.filter((item) => item.reason === reason);
      if (!first) return [];
      const more = others.length > 0 ? `等 ${others.length + 1} 个文件` : "";
      return reasons[reason](`“${first.file.name}”${more}`);
    })
    .join("；");
}
