import { isToday } from "./when-text.ts";

// 通知怎么分组、怎么合并。不依赖界面，测试直接加载这个文件

export type Notice = {
  id: string;
  /** 谁做的，头像用姓名的第一个字 */
  who: string;
  src?: string;
  /** 做了什么，接在名字后面，例如“评论了会议记录” */
  did: string;
  detail: string;
  /** 2026-12-23 14:30 这样的写法 */
  at: string;
  unread: boolean;
  /** 说的是哪件事，例如“评论:会议记录”。写得一样的合成一条 */
  about: string;
};

/** 面板里的一行，可能是好几条合成的 */
export type NoticeRow = {
  key: string;
  /** 合在一起的几条，新的在前 */
  notices: readonly [Notice, ...Notice[]];
  title: string;
  detail: string;
  unread: boolean;
};

export type NoticeSection = { key: "today" | "earlier"; label: string; rows: NoticeRow[] };

/** 李四、李四和王五、李四等 3 人 */
function peopleText(names: readonly string[]): string {
  const [first = "", second, ...more] = [...new Set(names)];
  if (!second) return first;
  return more.length ? `${first}等 ${more.length + 2} 人` : `${first}和${second}`;
}

function rowOf(notices: NoticeRow["notices"]): NoticeRow {
  const [newest] = notices;
  return {
    key: newest.about,
    notices,
    title: peopleText(notices.map(({ who }) => who)) + newest.did,
    detail: notices.length > 1 ? `${notices.length} 条 · ${newest.detail}` : newest.detail,
    unread: notices.some(({ unread }) => unread),
  };
}

/** 新的在前，分成今天和更早，同一件事在一组里只占一行。没有的那一组不列 */
export function noticeSections(notices: readonly Notice[], now: string): NoticeSection[] {
  const sorted = [...notices].sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
  const section = (key: NoticeSection["key"], label: string, list: readonly Notice[]) => {
    const same = new Map<string, [Notice, ...Notice[]]>();
    for (const notice of list) {
      const before = same.get(notice.about);
      if (before) before.push(notice);
      else same.set(notice.about, [notice]);
    }
    return { key, label, rows: [...same.values()].map(rowOf) };
  };
  return [
    section(
      "today",
      "今天",
      sorted.filter(({ at }) => isToday(at, now)),
    ),
    section(
      "earlier",
      "更早",
      sorted.filter(({ at }) => !isToday(at, now)),
    ),
  ].filter(({ rows }) => rows.length > 0);
}
