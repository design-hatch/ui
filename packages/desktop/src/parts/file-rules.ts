export type FileRules = {
  /** 能选哪些，写法和 <input accept> 一样，例如 ".pdf,.png,.jpg"、"image/*"。不传就都能选 */
  accept?: string;
  /** 单个最大多少 MB */
  maxMB?: number;
};

/** 没有收下的文件和原因 */
export type RejectedFile = {
  file: File;
  reason: "folder" | "type" | "size" | "count";
  /** 写给用户看的，例如“单个不能超过 50 MB” */
  message: string;
};

// 点开选的和拖进来的都用这里的规则检查，不碰界面

const MB = 1024 * 1024;

const tokensOf = (accept = "") =>
  accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);

/** 常见后缀对应的类型。松手前只知道类型、不知道名称，要靠它换算；类型一样的是同一种文件，例如 .jpg 和 .jpeg */
const TYPES: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  avif: "image/avif",
  heic: "image/heic",
  tiff: "image/tiff",
  tif: "image/tiff",
  mp4: "video/mp4",
  mov: "video/quicktime",
  mp3: "audio/mpeg",
  json: "application/json",
  html: "text/html",
  htm: "text/html",
  txt: "text/plain",
  csv: "text/csv",
  md: "text/markdown",
  markdown: "text/markdown",
  zip: "application/zip",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

/** 这几种各个系统报的类型不一样，松手前拿不准 */
const UNSURE = new Set(["text/csv", "text/markdown", "application/zip", "image/heic"]);
/** Windows 上装了 Excel，.csv 也报成这个 */
const EXCEL = "application/vnd.ms-excel";

const KINDS: Record<string, string> = {
  "image/*": "图片",
  "video/*": "视频",
  "audio/*": "音频",
  "text/*": "文本",
};

const nameOf = (token: string) =>
  KINDS[token] ??
  (token.startsWith(".")
    ? token.slice(1)
    : (Object.keys(TYPES).find((suffix) => TYPES[suffix] === token) ?? token.split("/")[1] ?? token)
  ).toUpperCase();

/** 格式的名字，例如 PDF、PNG、图片 */
export const formatNames = (accept?: string): string[] => [
  ...new Set(
    tokensOf(accept)
      .filter((token) => token !== "*/*")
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

const typeFits = (type: string, token: string) =>
  token === "*/*" || (token.endsWith("/*") ? type.startsWith(token.slice(0, -1)) : type === token);

function matches(file: File, accept?: string): boolean {
  const tokens = tokensOf(accept);
  if (tokens.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  // 系统报的类型可能是空的，也可能和别的系统不一样，按后缀再认一次
  const usual = TYPES[name.split(".").at(-1) ?? ""];
  return tokens.some((token) =>
    token.startsWith(".")
      ? name.endsWith(token) || (usual !== undefined && usual === TYPES[token.slice(1)])
      : typeFits(type, token) || (usual !== undefined && typeFits(usual, token)),
  );
}

/**
 * 松手前，按拖着的文件的类型看能不能放。只有确定一个都不行时才是 false：
 * 有的壳拿不到类型，有的后缀系统不认识，这时先当成能放，松手以后再按名称查
 */
export function mayDrop(types: readonly string[], accept?: string): boolean {
  const tokens = tokensOf(accept);
  if (tokens.length === 0 || types.length === 0) return true;
  const wanted = tokens.map((token) => (token.startsWith(".") ? TYPES[token.slice(1)] : token));
  // 要的里面有换算不出类型的，拿不准
  if (wanted.some((token) => token === undefined || UNSURE.has(token))) return true;
  return types.some((given) => {
    const type = given.toLowerCase();
    const maybe = type === EXCEL ? [type, "text/csv"] : [type];
    return !type || wanted.some((token) => token && maybe.some((one) => typeFits(one, token)));
  });
}

/** 分出收下的和没有收下的。folders 是拖进来的文件夹的名字：它看起来也像一个文件，但是读不出内容 */
export function checkFiles(
  files: readonly File[],
  {
    accept,
    maxMB,
    multiple = true,
    folders,
  }: FileRules & { multiple?: boolean; folders?: ReadonlySet<string> },
): { accepted: File[]; rejected: RejectedFile[] } {
  const accepted: File[] = [];
  const rejected: RejectedFile[] = [];
  const no = (file: File, reason: RejectedFile["reason"], message: string) =>
    rejected.push({ file, reason, message });
  for (const file of files) {
    if (folders?.has(file.name)) no(file, "folder", "不能添加文件夹");
    else if (!matches(file, accept)) no(file, "type", withNames("只支持", accept));
    else if (maxMB !== undefined && file.size > maxMB * MB)
      no(file, "size", `单个不能超过 ${maxMB} MB`);
    else if (!multiple && accepted.length > 0) no(file, "count", "一次只能选一个");
    else accepted.push(file);
  }
  return { accepted, rejected };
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
const ALL: Record<RejectedFile["reason"], string> = {
  folder: "不支持文件夹",
  type: "不支持这种文件",
  size: "文件太大",
  count: "一次只能选一个",
};
