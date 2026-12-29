// 邮件列表怎么排、怎么筛。不依赖界面，测试直接加载这个文件

export type MailFile = { name: string; bytes: number };
export type Mail = {
  id: string;
  /** 谁发的 */
  who: string;
  src?: string;
  subject: string;
  /** 列表里的第二行 */
  preview: string;
  /** 发给谁 */
  to: readonly string[];
  /** 2026-12-23 14:28 这样的写法 */
  at: string;
  /** 正文，一段一项 */
  body: readonly string[];
  files?: readonly MailFile[];
  unread?: boolean;
};

export type MailFilter = "all" | "unread" | "files";

/**
 * 新的在前。搜主题、发件人、收件人、正文和附件的名称，几个词用空格隔开时都要有。
 * stay 里的刚看过，只看未读时也还留着
 */
export function filterMails(
  mails: readonly Mail[],
  filter: MailFilter,
  query = "",
  stay: ReadonlySet<string> = new Set(),
): Mail[] {
  const words = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return mails
    .filter(({ id, who, subject, preview, to, body, files = [], unread }) => {
      if (filter === "unread" && !unread && !stay.has(id)) return false;
      if (filter === "files" && !files.length) return false;
      const text = [who, subject, preview, ...to, ...body, ...files.map(({ name }) => name)]
        .join("\n")
        .toLocaleLowerCase();
      return words.every((word) => text.includes(word));
    })
    .sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
}
