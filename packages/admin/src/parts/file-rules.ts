export type FileRules = {
  /** 能选哪些，写法和 <input accept> 一样，例如 ".xlsx,.csv"、"image/jpeg,image/png"、"image/*"。不传就都能选 */
  accept?: string;
  /** 单个最大多少 MB */
  maxMB?: number;
};

/** 没有收下的文件和原因 */
export type RejectedFile = {
  file: File;
  reason: "folder" | "type" | "size" | "count";
  /** 写给用户看的，例如“文件超过 20 MB，压缩后再试” */
  message: string;
};

// 按钮、拖进来和粘贴选的文件都用这里的规则检查。这个文件不引用别的部件，测试才能直接加载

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

const tokensOf = (accept = "") =>
  accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);

const KINDS: Record<string, string> = {
  "image/*": "图片",
  "video/*": "视频",
  "audio/*": "音频",
  "text/*": "文本",
  "image/jpeg": "JPG",
  "image/svg+xml": "SVG",
  "image/x-icon": "ICO",
  "image/vnd.microsoft.icon": "ICO",
  "audio/mpeg": "MP3",
  "video/quicktime": "MOV",
  "text/plain": "TXT",
  "application/x-zip-compressed": "ZIP",
  "application/msword": "DOC",
  "application/vnd.ms-excel": "XLS",
  "application/vnd.ms-powerpoint": "PPT",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "XLSX",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "PPTX",
};

/** 格式的名字：.xlsx 写成 xlsx，image/png 写成 PNG */
export function formatNames(accept?: string): string[] {
  const names = tokensOf(accept)
    .filter((token) => token !== "*/*")
    .map(
      (token) =>
        KINDS[token] ??
        (token.startsWith(".") ? token.slice(1) : (token.split("/")[1] ?? token).toUpperCase()),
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

function matches(file: File, accept?: string): boolean {
  const tokens = tokensOf(accept);
  if (tokens.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return tokens.some((token) =>
    token === "*/*"
      ? true
      : token.startsWith(".")
        ? name.endsWith(token)
        : token.endsWith("/*")
          ? type.startsWith(token.slice(0, -1))
          : type === token,
  );
}

/** “xlsx 和 csv”“JPG、PNG 和 GIF” */
const join = (names: string[]) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join("、")} 和 ${names.at(-1)}`;

export type CheckFilesParams = FileRules & {
  room?: number;
  noun?: Noun;
  /** 超出个数时说的话，例如“最多 9 张” */
  full?: string;
  /** 拖进来的文件夹的名字。它看起来也像一个文件，但是读不出内容 */
  folders?: ReadonlySet<string>;
};

/** 分出收下的和没有收下的。room 是还能放几个，超出的算没有收下 */
export function checkFiles(
  files: readonly File[],
  { accept, maxMB, room = Infinity, noun = "文件", full, folders }: CheckFilesParams,
): { accepted: File[]; rejected: RejectedFile[] } {
  const accepted: File[] = [];
  const rejected: RejectedFile[] = [];
  const no = (file: File, reason: RejectedFile["reason"], message: string) =>
    rejected.push({ file, reason, message });
  for (const file of files) {
    if (folders?.has(file.name)) no(file, "folder", "不能上传文件夹，请先压缩成一个文件");
    else if (!matches(file, accept))
      no(
        file,
        "type",
        `只支持 ${join(formatNames(accept))}，请换${noun === "图片" ? "一张图片" : "一个文件"}`,
      );
    else if (maxMB !== undefined && file.size > maxMB * MB)
      no(file, "size", `${noun}超过 ${maxMB} MB，压缩后再试`);
    else if (accepted.length >= room) no(file, "count", full ?? `已经放满，不能再加${noun}`);
    else accepted.push(file);
  }
  return { accepted, rejected };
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
