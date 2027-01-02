import { Calendar, Check, FileText, House, Kanban, Users } from "lucide-react";
import type { ReactNode } from "react";
import { Avatar } from "@ui/web/avatar";
import { Button } from "@ui/web/button";
import { Checkbox } from "@ui/web/checkbox";
import { cx } from "@ui/web/lib";
import { Tag, type TagTone } from "@ui/web/tag";

/** 用组件拼的示意界面：是一张图，不能操作，读屏只念 label */
export const Mockup = ({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) => (
  <div role="img" aria-label={label} className={className}>
    <div inert className="contents">
      {children}
    </div>
  </div>
);

const MENU = [
  { label: "首页", icon: House },
  { label: "文档", icon: FileText, current: true },
  { label: "日程", icon: Calendar },
  { label: "进度", icon: Kanban },
  { label: "成员", icon: Users },
];

/** 浏览器里的示意界面：左边菜单，中间文档，桌面上右边还有评论 */
export function BrowserPreview() {
  return (
    <div className="flex h-full ground-ui-page bg-ui-bg-page text-left">
      <ul className="flex w-45 shrink-0 flex-col gap-1 px-3 py-5">
        {MENU.map(({ label, icon: Icon, current }) => (
          <li
            key={label}
            className={cx(
              "flex items-center gap-2 rounded-ui-lg px-3 py-2 text-ui-sm",
              current
                ? "bg-ui-brand-subtle font-ui-semibold text-ui-brand-text"
                : "text-ui-text-secondary",
            )}
          >
            <Icon size={16} />
            {label}
          </li>
        ))}
      </ul>
      <div className="flex min-w-0 flex-1 flex-col gap-5 ground-ui-surface bg-ui-bg-surface px-8 py-6">
        <div className="flex flex-col gap-2">
          <p className="text-ui-3xl leading-ui-snug font-ui-bold">周三例会</p>
          <div className="flex items-center gap-2 text-ui-sm text-ui-text-secondary">
            <Avatar name="林晓" size="sm" />
            <Avatar name="许然" size="sm" />
            <Avatar name="沈一帆" size="sm" />3 人正在编辑
          </div>
        </div>
        <p className="text-ui-md leading-ui-relaxed text-ui-text-secondary">
          先看上周的三件事，再定下周的安排。每件事写清楚谁来做、什么时候完成。
        </p>
        <div className="flex flex-col gap-3">
          <p className="text-ui-lg font-ui-semibold">待办</p>
          <Checkbox checked>确认首页的文案</Checkbox>
          <Checkbox checked>把报名名单发给前台</Checkbox>
          <Checkbox checked={false}>周五前约好场地</Checkbox>
        </div>
        <div className="flex flex-col gap-3 text-ui-md">
          <p className="text-ui-lg font-ui-semibold">决定</p>
          {["活动改到下周六，报名截止到周四", "海报沿用上一版，只换日期"].map((text) => (
            <p key={text} className="flex items-center gap-2">
              <Check size={16} className="text-ui-brand-text" />
              {text}
            </p>
          ))}
        </div>
      </div>
      <div className="flex w-60 shrink-0 flex-col gap-3 px-4 py-6 max-ui-desktop:hidden">
        <Comment name="许然" time="10:24" text="文案改好了，再看一眼。" />
        <Comment name="沈一帆" time="10:31" text="场地约了周四下午。" />
      </div>
    </div>
  );
}

const Comment = ({ name, time, text }: { name: string; time: string; text: string }) => (
  <div className="flex flex-col gap-2 rounded-ui-xl ground-ui-surface bg-ui-bg-surface p-4 text-ui-sm shadow-ui-sm">
    <span className="flex items-center gap-2 text-ui-xs text-ui-text-secondary">
      <Avatar name={name} size="sm" />
      {time}
    </span>
    {text}
  </div>
);

const TODAY = [
  { name: "林晓", title: "周三例会", note: "14:00，三楼会议室" },
  { name: "许然", title: "确认首页的文案", note: "今天到期" },
  { name: "沈一帆", title: "约好周四的场地", note: "已完成" },
];
const TOMORROW = [
  { name: "周宁", title: "整理用户访谈", note: "上午" },
  { name: "林晓", title: "改好报名页", note: "下午" },
];

/** 手机里的示意界面 */
export function PhonePreview() {
  return (
    <div className="flex h-full flex-col gap-4 ground-ui-page bg-ui-bg-page px-4 pt-10 pb-4 text-left">
      <p className="text-ui-3xl font-ui-bold">今天</p>
      <Tasks items={TODAY} />
      <p className="text-ui-lg font-ui-semibold">明天</p>
      <Tasks items={TOMORROW} />
    </div>
  );
}

const Tasks = ({ items }: { items: typeof TODAY }) => (
  <div className="flex flex-col gap-2">
    {items.map(({ name, title, note }) => (
      <div
        key={title}
        className="flex items-center gap-3 rounded-ui-xl ground-ui-surface bg-ui-bg-surface p-3 shadow-ui-sm"
      >
        <Avatar name={name} size="sm" />
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-ui-md font-ui-semibold">{title}</span>
          <span className="text-ui-xs text-ui-text-secondary">{note}</span>
        </span>
      </div>
    ))}
  </div>
);

const Scene = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="flex w-full max-w-100 flex-col gap-4 rounded-ui-2xl ground-ui-raised bg-ui-bg-raised p-5 text-left shadow-ui-lg ui-tablet:p-6">
    <p className="text-ui-xl font-ui-bold">{title}</p>
    {children}
  </div>
);

/** 配图里的场景：一段文字和一条评论 */
export const EditingScene = () => (
  <Scene title="周年活动方案">
    <p className="text-ui-md leading-ui-relaxed text-ui-text-secondary">
      活动定在下周六下午，报名截止到周四。海报沿用上一版，只换日期。
    </p>
    <div className="flex flex-col gap-2 rounded-ui-xl bg-ui-brand-subtle p-4 text-ui-sm">
      <span className="flex items-center gap-2">
        <Avatar name="许然" size="sm" />
        <span className="font-ui-semibold">许然</span>
        <span className="text-ui-xs text-ui-text-secondary">刚刚</span>
      </span>
      周四前名单能定下来，我来通知大家。
    </div>
  </Scene>
);

const PROGRESS: { name: string; title: string; note: string; tag: string; tone: TagTone }[] = [
  { name: "林晓", title: "首页文案", note: "林晓负责", tag: "已完成", tone: "success" },
  { name: "许然", title: "活动海报", note: "许然负责", tag: "进行中", tone: "info" },
  { name: "沈一帆", title: "场地预订", note: "沈一帆负责", tag: "明天到期", tone: "warning" },
];

/** 配图里的场景：三件事各自的进度 */
export const ProgressScene = () => (
  <Scene title="本周进度">
    {PROGRESS.map(({ name, title, note, tag, tone }) => (
      <div key={title} className="flex items-center gap-3">
        <Avatar name={name} size="sm" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-ui-md font-ui-semibold">{title}</span>
          <span className="text-ui-xs text-ui-text-secondary">{note}</span>
        </span>
        <Tag tone={tone}>{tag}</Tag>
      </div>
    ))}
  </Scene>
);

const TIMES = [
  { time: "10:00–11:00", note: "3 人有空" },
  { time: "14:00–15:00", note: "全员有空", best: true },
  { time: "16:00–17:00", note: "2 人有空" },
];

/** 配图里的场景：三个时段，全员有空的那个标出来 */
export const ScheduleScene = () => (
  <Scene title="12 月 24 日，周四">
    <div className="flex flex-col gap-2">
      {TIMES.map(({ time, note, best }) => (
        <div
          key={time}
          className={cx(
            "flex items-center justify-between gap-3 rounded-ui-lg px-4 py-3",
            best ? "bg-ui-brand-subtle text-ui-brand-text" : "bg-ui-bg-sunken",
          )}
        >
          <span className={cx("text-ui-md", best ? "font-ui-semibold" : "font-ui-medium")}>
            {time}
          </span>
          <span className={cx("text-ui-sm", !best && "text-ui-text-secondary")}>{note}</span>
        </div>
      ))}
    </div>
    <Button size="md">发出邀请</Button>
  </Scene>
);

/** 压在首屏照片上的两张小卡片：待办和正在编辑的人 */
export const HeroCards = () => (
  <>
    <div className="absolute bottom-0 left-4 flex w-57.5 translate-y-9 flex-col gap-3 rounded-ui-2xl ground-ui-raised bg-ui-bg-raised p-5 text-left shadow-ui-lg ui-tablet:left-8 ui-tablet:w-65 ui-tablet:-translate-y-8 ui-desktop:-left-10 ui-desktop:-translate-y-0.5">
      <p className="text-ui-lg font-ui-semibold">今天的待办</p>
      <Checkbox checked>确认首页的文案</Checkbox>
      <Checkbox checked>把名单发给前台</Checkbox>
      <Checkbox checked={false}>约好周四的场地</Checkbox>
    </div>
    <div className="absolute top-5 right-5 flex items-center gap-2 rounded-ui-full ground-ui-raised bg-ui-bg-raised py-2 pr-4 pl-2 text-ui-md font-ui-medium shadow-ui-lg ui-tablet:top-10 ui-desktop:right-10">
      <Avatar name="林晓" size="sm" />
      <Avatar name="许然" size="sm" />
      正在编辑
    </div>
  </>
);
