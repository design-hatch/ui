/* 点选、拖进来和粘贴的文件收不收。只说收不收、为什么，写给用户看的话各端自己写 */

export type FileRules = {
  /** 能选哪些，写法和 <input accept> 一样，例如 ".pdf,.docx,image/*"。不传就都能选 */
  accept?: string;
  /** 单个最大多少 MB */
  maxMB?: number;
};

/**
 * 为什么没有收下
 * - `folder`：拖进来的是文件夹，读不出内容
 * - `type`：不是能选的格式
 * - `size`：超过大小
 * - `count`：前面的已经放满了
 */
export type RejectReason = "folder" | "type" | "size" | "count";

/** 看一个文件收不收要用到的几样，浏览器的 File 就有 */
export type FileLike = {
  /** 带后缀的文件名 */
  name: string;
  /** 系统报的类型，例如 "image/png"，认不出来时是空的 */
  type: string;
  /** 多少字节 */
  size: number;
};

/** 一种常见的格式 */
export type FileFormat = {
  /** 写给用户看的名字，例如 "JPG" */
  name: string;
  /** 算这种格式的后缀和类型，都是小写 */
  tokens: readonly string[];
  /** 同一个软件的几种都能选时，合起来的叫法，例如 "Word" */
  family?: string;
};

const MB = 1024 * 1024;

const office = (kind: string) => `application/vnd.openxmlformats-officedocument.${kind}`;

/**
 * 常见的格式。accept 里写了其中一个，同一行的就都认：.jpg 和 .jpeg 是一回事，手机给的文件可能只有类型、
 * 没有后缀，也有系统认不出类型、只能看后缀的，例如 Windows 上的 HEIC 照片
 */
export const FORMATS: readonly FileFormat[] = (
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

/** 这个后缀或类型是哪一种格式，例如 ".jpeg"、"image/png"。不认得时是 undefined */
export const formatOf = (token = ""): FileFormat | undefined =>
  FORMATS.find(({ tokens }) => tokens.includes(token));

const isAny = (token: string) => token === "*/*" || token === "*";

/** 把 accept 拆成一个个小写的后缀和类型。不带点的 pdf 这种，浏览器当成没写，这里也一样 */
export const tokensOf = (accept = ""): string[] =>
  accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter((token) => token.startsWith(".") || token.includes("/") || isAny(token));

/** 这个文件是不是 accept 里写的格式。没写就都是 */
export function matchesAccept(
  { name, type }: Pick<FileLike, "name" | "type">,
  accept?: string,
): boolean {
  const tokens = tokensOf(accept);
  const [file, kind] = [name.toLowerCase(), type.toLowerCase()];

  // 先看后缀：Windows 会把 CSV 的类型写成 Excel 的。没有后缀，或者“发票2026.12”这样认不出的，再看类型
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

/** 这几种各个系统报的类型不一样，松手前拿不准 */
const UNSURE = new Set(["CSV", "MD", "ZIP", "HEIC"]);

/** Windows 上装了 Excel，.csv 也报成这个 */
const EXCEL = "application/vnd.ms-excel";

/**
 * 松手前只知道拖着的文件的类型，看能不能放。只有确定一个都不行时才是 false：
 * 有的系统拿不到类型，有的后缀不认识，这时先当成能放，松手以后再按名称查
 */
export function mayAccept(types: readonly string[], accept?: string): boolean {
  const tokens = tokensOf(accept);
  if (tokens.length === 0 || types.length === 0) return true;

  const unsure = (token: string) => {
    const format = formatOf(token);
    return isAny(token) || (format ? UNSURE.has(format.name) : token.startsWith("."));
  };
  if (tokens.some(unsure)) return true;

  const fits = (type: string, token: string) =>
    token.endsWith("/*")
      ? type.startsWith(token.slice(0, -1))
      : type === token || (formatOf(type) !== undefined && formatOf(type) === formatOf(token));

  return types.some((given) => {
    const type = given.toLowerCase();
    const maybe = type === EXCEL ? [type, "text/csv"] : [type];
    return !type || tokens.some((token) => maybe.some((one) => fits(one, token)));
  });
}

export type CheckFilesParams = FileRules & {
  /** 还能放几个，不传就不限 */
  room?: number;
  /** 拖进来的文件夹的名字。它看起来也像一个文件，但是读不出内容 */
  folders?: ReadonlySet<string>;
};

export type CheckFilesResult<Item> = {
  /** 收下的，顺序不变 */
  accepted: Item[];
  /** 没有收下的 */
  rejected: {
    /** 哪一个 */
    file: Item;
    /** 为什么 */
    reason: RejectReason;
  }[];
};

/** 分出收下的和没有收下的，格式不对的不占名额 */
export function checkFiles<Item extends FileLike>(
  files: readonly Item[],
  { accept, maxMB = Infinity, room = Infinity, folders }: CheckFilesParams,
): CheckFilesResult<Item> {
  const accepted: Item[] = [];
  const rejected: CheckFilesResult<Item>["rejected"] = [];

  for (const file of files) {
    const reason: RejectReason | false =
      (folders?.has(file.name) && "folder") ||
      (!matchesAccept(file, accept) && "type") ||
      (file.size > maxMB * MB && "size") ||
      (accepted.length >= room && "count");

    if (reason) rejected.push({ file, reason });
    else accepted.push(file);
  }

  return { accepted, rejected };
}
