import marketStalls from "../assets/illustrations/market-stalls.png";
import cityNight from "../assets/photos/city-night.jpg";
import coffeePastry from "../assets/photos/coffee-pastry.jpg";
import deskNotebook from "../assets/photos/desk-notebook.jpg";
import floorPlan from "../assets/photos/floor-plan.jpg";
import friendsBack from "../assets/photos/friends-back.jpg";
import whiteboardNotes from "../assets/photos/whiteboard-notes.jpg";
import { KB, MB } from "../layouts/file-size";
import type { FileEntry } from "../layouts/files";

const folder = (name: string, count: number): FileEntry => ({
  id: name,
  name,
  folder: true,
  count,
});
const file = (name: string, size: number, src?: string): FileEntry => ({
  id: name,
  name,
  size,
  src,
});

/** 项目计划里的 20 项，照“窗口缩放_全屏” */
export const PLAN_FILES: readonly FileEntry[] = [
  folder("活动照片", 48),
  folder("设计稿", 12),
  folder("会议记录", 9),
  file("封面图.png", 8.6 * MB, deskNotebook),
  file("场地平面图.png", 3.4 * MB, floorPlan),
  file("海报.png", 12 * MB, marketStalls),
  file("会议记录.md", 86 * KB),
  file("采访提纲.md", 36 * KB),
  file("报名表.csv", 210 * KB),
  file("使用说明.md", 96 * KB),
  file("常见问题.md", 64 * KB),
  file("季度汇报.pptx", 5.2 * MB),
  file("合影.png", 6.1 * MB, friendsBack),
  file("签到表.csv", 18 * KB),
  file("预算表.csv", 42 * KB),
  file("旧版说明.md", 320 * KB),
  file("发布清单.md", 48 * KB),
  file("夜景.png", 9.8 * MB, cityNight),
  file("菜单.png", 2.2 * MB, coffeePastry),
  file("物料清单.csv", 30 * KB),
];

/** 还只有 9 项的时候，照“主窗口_带检查器”。先后也和上面不一样 */
export const PLAN_FILES_FEW: readonly FileEntry[] = [
  "活动照片",
  "设计稿",
  "封面图.png",
  "场地平面图.png",
  "会议记录.md",
  "采访提纲.md",
  "海报.png",
  "报名表.csv",
  "使用说明.md",
].flatMap((name) => PLAN_FILES.filter((entry) => entry.name === name));

/** 会议记录文件夹里的 8 项，照“内容_文件管理”。“内容_拖入文件”是前 5 项 */
export const MEETING_FILES: readonly FileEntry[] = [
  file("第一次会议.md", 86 * KB),
  file("第二次会议.md", 64 * KB),
  file("录音.m4a", 24 * MB),
  file("白板照片.png", 3.1 * MB, whiteboardNotes),
  folder("附件", 6),
  file("议程.md", 12 * KB),
  file("合影.png", 6.1 * MB, friendsBack),
  file("演示.pptx", 5.2 * MB),
];

/** 侧边栏里的文件树 */
export const FILE_TREE = [
  {
    key: "materials",
    label: "项目资料",
    children: [
      {
        key: "meetings",
        label: "会议记录",
        children: [
          { key: "first", label: "第一次会议.md" },
          { key: "second", label: "第二次会议.md" },
        ],
      },
      {
        key: "drafts",
        label: "设计稿",
        children: [
          { key: "cover", label: "封面图.png" },
          { key: "poster", label: "海报.png" },
        ],
      },
      { key: "readme", label: "说明.md" },
    ],
  },
  { key: "archive", label: "归档", children: [{ key: "old", label: "旧版说明.md" }] },
];
/** 一打开就展开的 */
export const OPEN_FOLDERS = ["materials", "meetings"];
