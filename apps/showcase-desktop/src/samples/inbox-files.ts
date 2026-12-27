import type { TagTone } from "@/components/ui/tag";

export type InboxFile = {
  id: string;
  name: string;
  kind: "doc" | "sheet" | "image";
  state: string;
  tone: TagTone;
  /** 还没有人管时是 null */
  owner: string | null;
  time: string;
  /** 单位 KB */
  size: number;
};

/** 和设计稿“表格”里的一样 */
export const inboxFiles: readonly InboxFile[] = [
  {
    id: "plan",
    name: "项目计划",
    kind: "doc",
    state: "已完成",
    tone: "success",
    owner: "张三",
    time: "12-23 14:30",
    size: 2458,
  },
  {
    id: "notes",
    name: "会议记录",
    kind: "doc",
    state: "进行中",
    tone: "info",
    owner: "李四",
    time: "12-23 09:12",
    size: 86,
  },
  {
    id: "budget",
    name: "预算表",
    kind: "sheet",
    state: "待审核",
    tone: "warning",
    owner: "王五",
    time: "12-22 18:05",
    size: 1126,
  },
  {
    id: "cover",
    name: "封面图",
    kind: "image",
    state: "已完成",
    tone: "success",
    owner: "张三",
    time: "12-21 11:40",
    size: 8806,
  },
  {
    id: "old",
    name: "旧版说明",
    kind: "doc",
    state: "已过期",
    tone: "neutral",
    owner: "赵六",
    time: "12-18 16:20",
    size: 320,
  },
];

/** 很多行，看滚动用。第 3 行还没有人管 */
export const inboxManyFiles = (count: number): InboxFile[] =>
  Array.from({ length: count }, (_, index) => {
    const base = inboxFiles[index % inboxFiles.length] as InboxFile;
    return {
      ...base,
      id: `file-${index + 1}`,
      name: `${base.name} ${index + 1}`,
      owner: index === 2 ? null : base.owner,
    };
  });

export const inboxFileSize = (size: number): string =>
  size < 1024 ? `${size} KB` : `${(size / 1024).toFixed(1)} MB`;
