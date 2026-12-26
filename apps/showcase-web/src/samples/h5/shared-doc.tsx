import { Checkbox } from "@/components/ui/checkbox";
import type { SharedDocProps } from "../../layouts/shared-doc";

const TODOS = [
  { text: "确认首页的文案", done: true },
  { text: "把报名名单发给前台", done: true },
  { text: "周五前约好场地", done: false },
  { text: "打印签到表", done: false },
];

// 照抄设计稿 web-layouts.pen
export const SHARED_DOC: SharedDocProps = {
  sharer: { name: "林晓", time: "今天 10:24" },
  title: "周年开放日筹备",
  editors: ["林晓", "许然", "沈一帆"],
  openHref: "/download",
  children: (
    <>
      <p className="text-ui-lg leading-ui-relaxed">
        开放日定在 1 月 2 日周六下午，报名 12 月 31 日截止。海报沿用上一版，只换日期。
      </p>
      <h2 className="text-ui-xl font-semibold">待办</h2>
      <ul className="flex flex-col gap-4">
        {TODOS.map(({ text, done }) => (
          <li key={text} className="flex items-start gap-3 py-1.5 text-ui-lg">
            {/* 只给看，不能勾 */}
            <span inert className="flex">
              <Checkbox checked={done} />
            </span>
            <span className="min-w-0 wrap-anywhere">
              <span className="sr-only">{done ? "已完成：" : "未完成："}</span>
              {text}
            </span>
          </li>
        ))}
      </ul>
    </>
  ),
};
