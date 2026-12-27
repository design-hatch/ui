import type { TagTone } from "@/components/ui/tag";

export type InboxFile = {
  id: string;
  name: string;
  kind: "doc" | "sheet" | "image" | "folder";
  state: string;
  tone: TagTone;
  /** 还没有人管时是 null */
  owner: string | null;
  time: string;
  /** 单位 KB。文件夹是 null */
  size: number | null;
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

const folder = { kind: "folder", state: "", tone: "neutral", owner: "张三", size: null } as const;

/** 有文件夹，名称带后缀：看改名、剪切和拖动用 */
export const inboxFolderFiles: readonly InboxFile[] = [
  { ...folder, id: "materials", name: "项目资料", time: "12-23 16:00" },
  { ...folder, id: "archive", name: "归档 2.0", time: "12-20 10:00" },
  ...inboxFiles.map((file) => ({
    ...file,
    name: `${file.name}${{ doc: ".docx", sheet: ".xlsx", image: ".png", folder: "" }[file.kind]}`,
  })),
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

/** 文件夹没有大小，表格里写“—” */
export const inboxFileSize = (size: number | null): string | null =>
  size === null ? null : size < 1024 ? `${size} KB` : `${(size / 1024).toFixed(1)} MB`;
