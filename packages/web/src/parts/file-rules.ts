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

/**
 * 常见的格式：名字、扩展名和类型、同一个软件的几种一起能选时叫什么。
 * accept 里写了其中一个，同一行的就都认：.jpg 和 .jpeg 是一回事，手机给的文件可能只有类型、没有扩展名，
 * 也有系统认不出类型、只能看扩展名的，例如 Windows 上的 HEIC 照片
 */
const FORMATS = (
  [
    ["PDF", ".pdf application/pdf"],
    ["DOC", ".doc application/msword", "Word"],
    ["DOCX", `.docx ${office("wordprocessingml.document")}`, "Word"],
    ["XLS", ".xls application/vnd.ms-excel", "Excel"],
    ["XLSX", `.xlsx ${office("spreadsheetml.sheet")}`, "Excel"],
    ["PPT", ".ppt application/vnd.ms-powerpoint", "PPT"],
    ["PPTX", `.pptx ${office("presentationml.presentation")}`, "PPT"],
    ["ODT", ".odt application/vnd.oasis.opendocument.text"],
    ["ODS", ".ods application/vnd.oasis.opendocument.spreadsheet"],
    ["ODP", ".odp application/vnd.oasis.opendocument.presentation"],
    ["RTF", ".rtf application/rtf text/rtf"],
    ["EPUB", ".epub application/epub+zip"],
    ["TXT", ".txt text/plain"],
    ["CSV", ".csv text/csv"],
    ["MD", ".md .markdown text/markdown"],
    ["HTML", ".html .htm text/html"],
    ["CSS", ".css text/css"],
    ["XML", ".xml text/xml application/xml"],
    ["JSON", ".json application/json"],
    ["JPG", ".jpg .jpeg .jfif image/jpeg image/jpg"],
    ["PNG", ".png image/png"],
    ["GIF", ".gif image/gif"],
    ["WEBP", ".webp image/webp"],
    ["AVIF", ".avif image/avif"],
    ["HEIC", ".heic .heif image/heic image/heif"],
    ["SVG", ".svg image/svg+xml"],
    ["TIFF", ".tif .tiff image/tiff"],
    ["BMP", ".bmp image/bmp image/x-ms-bmp"],
    ["ICO", ".ico image/x-icon image/vnd.microsoft.icon"],
    ["MP4", ".mp4 .m4v video/mp4 video/x-m4v"],
    ["MOV", ".mov video/quicktime"],
    ["WEBM", ".webm video/webm"],
    ["AVI", ".avi video/x-msvideo"],
    ["MKV", ".mkv video/x-matroska video/matroska"],
    ["WMV", ".wmv video/x-ms-wmv"],
    ["MPEG", ".mpg .mpeg video/mpeg"],
    ["3GP", ".3gp video/3gpp"],
    ["MP3", ".mp3 audio/mpeg audio/mp3"],
    ["M4A", ".m4a audio/mp4 audio/m4a audio/x-m4a"],
    ["WAV", ".wav audio/wav audio/x-wav audio/wave audio/vnd.wave"],
    ["AAC", ".aac audio/aac"],
    ["FLAC", ".flac audio/flac audio/x-flac"],
    ["OGG", ".ogg .oga audio/ogg"],
    ["WMA", ".wma audio/x-ms-wma"],
    ["AMR", ".amr audio/amr"],
    ["ZIP", ".zip application/zip application/x-zip-compressed"],
    ["RAR", ".rar application/vnd.rar application/x-rar-compressed"],
    ["7Z", ".7z application/x-7z-compressed"],
  ] as [name: string, tokens: string, family?: string][]
).map(([name, tokens, family]) => ({ name, tokens: tokens.split(" "), family }));

function office(kind: string) {
  return `application/vnd.openxmlformats-officedocument.${kind}`;
}

const formatOf = (token = "") => FORMATS.find(({ tokens }) => tokens.includes(token));

/** 一整类。application/* 这种说不出是什么的不写 */
const KINDS: Record<string, string> = {
  "image/*": "图片",
  "video/*": "视频",
  "audio/*": "音频",
  "text/*": "文本",
  "font/*": "字体",
};

const isAny = (token: string) => token === "*/*" || token === "*";

/** 不带点的 pdf 这种，浏览器当成没写，这里也一样 */
const tokensOf = (accept = "") =>
  accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter((token) => token.startsWith(".") || token.includes("/") || isAny(token));

/** 能选的格式的名字。什么都能选，或者有一种说不出名字时是空的：只写认得的几种，会让人以为别的都不行 */
export function formatNames(accept?: string): string[] {
  const tokens = tokensOf(accept);
  const formats = tokens.map(formatOf);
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

function matches({ name, type }: { name: string; type: string }, accept?: string): boolean {
  const tokens = tokensOf(accept);
  const [file, kind] = [name.toLowerCase(), type.toLowerCase()];
  // 先看扩展名：Windows 会把 CSV 的类型写成 Excel 的。没有扩展名，或者“发票2026.12”这样认不出的，再看类型
  const format = formatOf(/\.[^.]+$/.exec(file)?.[0]) ?? formatOf(kind);
  return (
    tokens.length === 0 ||
    tokens.some((token) => {
      if (isAny(token) || token === kind) return true;
      if (token.endsWith("/*")) {
        const group = token.slice(0, -1);
        return [kind, ...(format?.tokens ?? [])].some((item) => item.startsWith(group));
      }
      if (formatOf(token)) return formatOf(token) === format;
      return file.endsWith(token.startsWith(".") ? token : `.${token.split("/")[1]}`);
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
    type: (which) => `${which}格式不支持，${choices ? spaced(`请换成${choices}`) : "请换一个文件"}`,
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
