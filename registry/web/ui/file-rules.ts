export type FileRules = {
  /** 能选哪些，写法和 <input accept> 一样，例如 ".pdf,.doc,.docx,image/*"。不传就都能选 */
  accept?: string;
  /** 单个最大多少 MB */
  maxMB?: number;
};

// 点选和拖进来的文件都用这里的规则检查，写给访客看的限制和原因也从这里来。
// 这个文件不引用别的部件，测试才能直接加载

export type RejectReason = "folder" | "type" | "size" | "count";
export type RejectedFile = { name: string; reason: RejectReason };

const KB = 1024;
const MB = KB * 1024;
const GB = MB * 1024;

/** 文件大小，例如 2.4 MB。KB 不带小数，不到 1 KB 的也写 1 */
export function formatSize(bytes: number): string {
  if (!(bytes > 0)) return "0 KB";
  // 差一点到 1 MB 的，四舍五入后不能写成 1024 KB
  if (Math.round(bytes / KB) < 1024) return `${Math.max(1, Math.round(bytes / KB))} KB`;
  const [size, unit] = Math.round((bytes / MB) * 10) / 10 < 1024 ? [MB, "MB"] : [GB, "GB"];
  return `${Math.round((bytes / Number(size)) * 10) / 10} ${unit}`;
}

/** 常见的几种写成访客认得的名字。extensions 都能选时才用这个名字，只收其中一种就直接写扩展名 */
const FORMATS = [
  { name: "PDF", extensions: { ".pdf": "application/pdf" } },
  {
    name: "Word",
    extensions: {
      ".doc": "application/msword",
      ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    },
  },
  {
    name: "Excel",
    extensions: {
      ".xls": "application/vnd.ms-excel",
      ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    },
  },
  {
    name: "PPT",
    extensions: {
      ".ppt": "application/vnd.ms-powerpoint",
      ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    },
  },
] satisfies { name: string; extensions: Record<string, string> }[];

/** 扩展名和类型对不上名字的几种 */
const NAMES: Record<string, string> = {
  "image/*": "图片",
  "video/*": "视频",
  "audio/*": "音频",
  "text/*": "文本",
  ".jpeg": "JPG",
  "image/jpeg": "JPG",
  "image/svg+xml": "SVG",
  "audio/mpeg": "MP3",
  "video/quicktime": "MOV",
  "text/plain": "TXT",
  "application/x-zip-compressed": "ZIP",
};

/** 系统认不出类型时，file.type 是空的，要再看扩展名。例如 Windows 上的 HEIC 照片 */
const KINDS: Record<string, RegExp> = {
  "image/": /\.(jpe?g|png|gif|webp|avif|heic|heif|bmp|svg|tiff?)$/,
  "video/": /\.(mp4|mov|m4v|webm|avi|mkv|wmv)$/,
  "audio/": /\.(mp3|m4a|wav|aac|flac|ogg|wma)$/,
  "text/": /\.(txt|csv|md|html?|css)$/,
};

const tokensOf = (accept = "") =>
  accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);

/** 能选的格式的名字。什么都能选时是空的 */
export function formatNames(accept?: string): string[] {
  const tokens = tokensOf(accept);
  if (tokens.includes("*/*")) return [];
  const names = tokens.map((token) => {
    const format = FORMATS.find(({ extensions }) =>
      Object.entries(extensions).some((pair) => pair.includes(token)),
    );
    if (!format) return NAMES[token] ?? token.replace(/^\.|^.*\//, "").toUpperCase();
    const pairs = Object.entries(format.extensions);
    const whole = pairs.every((pair) => pair.some((item) => tokens.includes(item)));
    const own = pairs.find((pair) => pair.includes(token))?.[0] ?? token;
    return whole ? format.name : own.slice(1).toUpperCase();
  });
  return [...new Set(names)];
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

function matches({ name, type }: { name: string; type: string }, accept?: string): boolean {
  const tokens = tokensOf(accept);
  const [file, kind] = [name.toLowerCase(), type.toLowerCase()];
  return (
    tokens.length === 0 ||
    tokens.some((token) => {
      if (token === "*/*") return true;
      if (token.startsWith(".")) return file.endsWith(token);
      if (token.endsWith("/*")) {
        const group = token.slice(0, -1);
        return kind.startsWith(group) || Boolean(KINDS[group]?.test(file));
      }
      const own = FORMATS.flatMap(({ extensions }) => Object.entries(extensions));
      const extension = own.find(([, mime]) => mime === token)?.[0] ?? `.${token.split("/")[1]}`;
      return (
        kind === token ||
        file.endsWith(extension) ||
        (token === "image/jpeg" && file.endsWith(".jpg"))
      );
    })
  );
}

/** 分出收下的和没有收下的。room 是还能放几个，folders 是拖进来的文件夹的名字：它看起来也像一个文件，但是读不出内容 */
export function checkFiles<Item extends { name: string; type: string; size: number }>(
  files: readonly Item[],
  {
    accept,
    maxMB = Infinity,
    room = Infinity,
    folders,
  }: FileRules & { room?: number; folders?: ReadonlySet<string> },
): { accepted: Item[]; rejected: RejectedFile[] } {
  const accepted: Item[] = [];
  const rejected: RejectedFile[] = [];
  for (const file of files) {
    const reason: RejectReason | false =
      (folders?.has(file.name) && "folder") ||
      (!matches(file, accept) && "type") ||
      (file.size > maxMB * MB && "size") ||
      (accepted.length >= room && "count");
    if (reason) rejected.push({ name: file.name, reason });
    else accepted.push(file);
  }
  return { accepted, rejected };
}

/** 没有收下的写清是哪个、为什么、怎么改。全都收下时是空的 */
export function explainRejected(
  rejected: readonly RejectedFile[],
  { accept, maxMB, max = Infinity }: FileRules & { max?: number },
): string {
  const names = formatNames(accept);
  const choices = [names.slice(0, -1).join("、"), names.at(-1)].filter(Boolean).join("或");
  const reasons: Record<RejectReason, (which: string) => string> = {
    folder: (which) => `${which}是文件夹，请选里面的文件`,
    type: (which) => `${which}格式不支持，${spaced(`请换成${choices}`)}`,
    size: (which) => `${which}超过 ${maxMB} MB，请压缩后再选`,
    count: (which) => `最多放 ${max} 个文件，${which}没有加上`,
  };
  return (["folder", "type", "size", "count"] as const)
    .flatMap((reason) => {
      const [first, ...others] = rejected.filter((file) => file.reason === reason);
      if (!first) return [];
      const more = others.length > 0 ? `等 ${others.length + 1} 个文件` : "";
      return reasons[reason](`“${first.name}”${more}`);
    })
    .join("；");
}
