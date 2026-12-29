import marketStalls from "../assets/illustrations/market-stalls.png";
import cityNight from "../assets/photos/city-night.jpg";
import coffeePastry from "../assets/photos/coffee-pastry.jpg";
import deskNotebook from "../assets/photos/desk-notebook.jpg";
import floorPlan from "../assets/photos/floor-plan.jpg";
import friendsBack from "../assets/photos/friends-back.jpg";
import riverside from "../assets/photos/riverside.jpg";
import weekendMarket from "../assets/photos/weekend-market.jpg";
import whiteboardNotes from "../assets/photos/whiteboard-notes.jpg";
import { KB, MB } from "../layouts/file-size";
import type { FileItem } from "../layouts/files";

type More = Partial<
  Pick<FileItem, "starred" | "color" | "width" | "height"> & { src: string; id: string }
>;

/** 一个文件夹里的几项。id 是“文件夹/名称” */
const inside = (parent: string | undefined) => {
  const base = (name: string, date: string, id = parent ? `${parent}/${name}` : name) => ({
    id,
    name,
    modified: `2026-${date}`,
    ...(parent !== undefined && { parent }),
  });
  return {
    folder: (name: string, date: string, { id, count }: { id?: string; count?: number } = {}) =>
      ({ ...base(name, date, id), folder: true, count }) satisfies FileItem,
    file: (name: string, date: string, size: number, { id, ...more }: More = {}) =>
      ({ ...base(name, date, id), size, ...more }) satisfies FileItem,
  };
};

const top = inside(undefined);
const materials = inside("materials");
const meetings = inside("meetings");
const attachments = inside("attachments");
const drafts = inside("drafts");
const archive = inside("archive");

/** 拖进来的三个，照“内容_文件管理”的传输面板 */
export const DROPPED = [
  { name: "议程.md", size: 12 * KB },
  { name: "合影.png", size: 6.1 * MB, src: friendsBack },
  { name: "演示.pptx", size: 5.2 * MB },
] as const;

/** 整个文件树。“会议记录”里是 5 项，照“内容_拖入文件” */
export const FOLDERS: readonly FileItem[] = [
  top.folder("项目资料", "12-23 09:12", { id: "materials" }),
  top.folder("归档", "11-30 18:20", { id: "archive" }),
  materials.folder("会议记录", "12-22 16:40", { id: "meetings" }),
  materials.folder("设计稿", "12-21 10:05", { id: "drafts" }),
  materials.file("说明.md", "12-10 09:30", 18 * KB),
  meetings.folder("附件", "12-15 17:10", { id: "attachments" }),
  meetings.file("第一次会议.md", "12-08 11:30", 86 * KB, { id: "first-meeting" }),
  meetings.file("第二次会议.md", "12-15 11:42", 64 * KB),
  meetings.file("录音.m4a", "12-15 11:45", 24 * MB),
  meetings.file("白板照片.png", "12-15 11:50", 3.1 * MB, { src: whiteboardNotes }),
  attachments.file("场地平面图.png", "12-15 16:02", 3.4 * MB, { src: floorPlan }),
  attachments.file("报名表.csv", "12-15 16:03", 210 * KB),
  attachments.file("预算表.csv", "12-15 16:03", 1.1 * MB),
  attachments.file("物料清单.csv", "12-15 16:04", 30 * KB),
  attachments.file("采访提纲.md", "12-15 16:20", 36 * KB),
  attachments.file("旧版说明.md", "12-15 17:10", 320 * KB),
  drafts.file("封面图.png", "12-20 15:20", 8.6 * MB, { src: deskNotebook }),
  drafts.file("海报.png", "12-21 10:05", 12 * MB, { src: marketStalls }),
  drafts.file("插图.png", "12-18 14:00", 2.8 * MB, { src: weekendMarket }),
  archive.file("旧版说明.md", "10-12 09:00", 320 * KB),
  archive.file("江边.png", "11-08 17:40", 4.2 * MB, { src: riverside }),
];

const plan = inside("plan");
const HD = { width: 1920, height: 1080 };

/** 项目计划里的 20 项，照“主窗口_带检查器”“窗口缩放_全屏”。文件夹里的还没读进来，只知道有几项 */
export const PLAN: readonly FileItem[] = [
  plan.folder("活动照片", "12-21 18:00", { count: 48 }),
  plan.folder("设计稿", "12-21 10:05", { count: 12 }),
  plan.folder("会议记录", "12-22 16:40", { id: "plan-meetings", count: 8 }),
  plan.file("封面图.png", "12-22 15:20", 8.6 * MB, {
    id: "cover",
    src: deskNotebook,
    ...HD,
    starred: true,
    color: "#257DE0",
  }),
  plan.file("场地平面图.png", "12-22 11:08", 3.4 * MB, {
    src: floorPlan,
    width: 2400,
    height: 1600,
  }),
  plan.file("海报.png", "12-21 10:05", 12 * MB, { src: marketStalls, width: 2480, height: 3508 }),
  plan.file("会议记录.md", "12-20 11:42", 86 * KB),
  plan.file("采访提纲.md", "12-19 16:20", 36 * KB),
  plan.file("报名表.csv", "12-23 09:12", 210 * KB),
  plan.file("使用说明.md", "12-18 10:15", 96 * KB),
  plan.file("常见问题.md", "12-18 10:40", 64 * KB),
  plan.file("季度汇报.pptx", "12-17 17:30", 5.2 * MB),
  plan.file("合影.png", "12-12 14:06", 6.1 * MB, { src: friendsBack, ...HD }),
  plan.file("签到表.csv", "12-12 13:50", 18 * KB),
  plan.file("预算表.csv", "12-11 09:25", 1.1 * MB),
  plan.file("旧版说明.md", "11-30 18:20", 320 * KB),
  plan.file("发布清单.md", "12-10 16:00", 48 * KB),
  plan.file("夜景.png", "10-26 20:18", 9.8 * MB, { src: cityNight, width: 3840, height: 2160 }),
  plan.file("菜单.png", "10-19 08:45", 2.2 * MB, { src: coffeePastry, ...HD }),
  plan.file("物料清单.csv", "12-09 15:30", 30 * KB),
];
