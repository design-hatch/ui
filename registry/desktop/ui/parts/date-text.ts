type DateType = "date" | "datetime" | "time";

// 日期框里写的字认不出来时，说得出原因。测试直接加载这个文件，所以类型也不从 date.ts 引

const EXAMPLES: Record<DateType, string> = {
  date: "写成 2026-12-26 这样的日期",
  datetime: "写成 2026-12-26 14:30 这样的日期和时间",
  time: "写成 14:30 这样的时间",
};

/** 看着像一个日期、一个时间，只是没有这一天、没有这个点 */
const DATE_LIKE = /^\d{4}\s*[-/.年]\s*\d{1,2}\s*[-/.月]\s*\d{1,2}\s*日?$|^\d{8}$/;
const TIME_LIKE = /^\d{1,2}:\d{2}$|^\d{4}$/;

/**
 * 认不出来的原因。text 是已经知道认不出来的字，parseDate 用来分清错在日期还是时间，
 * 传 date.ts 的 parseDateText
 */
export function whyNotDate(
  type: DateType,
  text: string,
  parseDate: (type: DateType, text: string) => string | null,
): string {
  const clean = text.normalize("NFKC").trim();
  if (type === "date") return DATE_LIKE.test(clean) ? "没有这个日期" : EXAMPLES.date;
  if (type === "time") return TIME_LIKE.test(clean) ? "没有这个时间" : EXAMPLES.time;
  const [, day = "", time = ""] =
    /^(.+?)(?:\s+|T)(\S+)$/.exec(clean) ?? /^(\d{8})(\d{4})$/.exec(clean) ?? [];
  if (!day && DATE_LIKE.test(clean) && parseDate("date", clean)) return "还要写上时间，例如 14:30";
  if (!DATE_LIKE.test(day) || !TIME_LIKE.test(time)) return EXAMPLES.datetime;
  return parseDate("date", day) === null ? "没有这个日期" : "没有这个时间";
}
