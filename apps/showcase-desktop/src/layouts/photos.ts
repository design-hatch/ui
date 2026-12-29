// 媒体库里的照片长什么样，和怎么按月、按年分组。不依赖界面，测试直接加载这个文件

export type Photo = {
  id: string;
  name: string;
  /** 哪天照的，2026-12-21 这样的写法 */
  taken: string;
  src: string;
  /** 每一串里的第一张。按月看时只露这些 */
  featured: boolean;
};

export const PHOTO_VIEWS = [
  { value: "year", label: "年" },
  { value: "month", label: "月" },
  { value: "all", label: "全部" },
] as const;
export type PhotoView = (typeof PHOTO_VIEWS)[number]["value"];

/** 一张最窄多少、封面多高。⌘ 加滚轮在这几档之间换，平时是第二档 */
export const PHOTO_SIZES = [
  { min: 120, cover: 72 },
  { min: 180, cover: 112 },
  { min: 250, cover: 160 },
  { min: 340, cover: 220 },
] as const;

export type PhotoFilter = {
  /** 搜索框里写的，搜名称 */
  query: string;
  /** 2026-12 这样的写法。一个都没勾就是不限 */
  months: readonly string[];
};

const monthOf = ({ taken }: Photo) => taken.slice(0, 7);

/** 几个词用空格隔开时都要有 */
export function filterPhotos(
  photos: readonly Photo[],
  { query, months }: PhotoFilter,
): readonly Photo[] {
  const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length && !months.length) return photos;
  return photos.filter((photo) => {
    const text = photo.name.toLocaleLowerCase();
    return (
      words.every((word) => text.includes(word)) &&
      (!months.length || months.includes(monthOf(photo)))
    );
  });
}

export type PhotoMonth = { month: string; photos: readonly Photo[] };

/** 按月分开，新的在前。同一天的照原来的先后 */
export function photoMonths(photos: readonly Photo[]): PhotoMonth[] {
  const months = new Map<string, Photo[]>();
  for (const photo of photos.toSorted((a, b) =>
    a.taken < b.taken ? 1 : a.taken > b.taken ? -1 : 0,
  )) {
    const month = monthOf(photo);
    const list = months.get(month);
    if (list) list.push(photo);
    else months.set(month, [photo]);
  }
  return [...months].map(([month, list]) => ({ month, photos: list }));
}

/** 按月看时露在外面的几张。挑出来的都删掉了，就露前面几张，这个月不会凭空消失 */
export function highlights(photos: readonly Photo[]): readonly Photo[] {
  const featured = photos.filter((photo) => photo.featured);
  return featured.length ? featured : photos.slice(0, 4);
}

/** 把几个月再按年分开 */
export function photoYears(months: readonly PhotoMonth[]) {
  const years = [...new Set(months.map(({ month }) => month.slice(0, 4)))];
  return years.map((year) => {
    const own = months.filter(({ month }) => month.startsWith(year));
    return { year, months: own, count: own.reduce((sum, { photos }) => sum + photos.length, 0) };
  });
}

/** 今年的写 12月，往年的写 2025年12月 */
export function monthLabel(month: string, now: string): string {
  const [year, number] = month.split("-");
  const label = `${Number(number)}月`;
  return year === now.slice(0, 4) ? label : `${year}年${label}`;
}

/** 今年的写 12-21，往年的写 2025-12-21 */
export const takenText = (taken: string, now: string) =>
  taken.slice(0, 4) === now.slice(0, 4) ? taken.slice(5) : taken;
