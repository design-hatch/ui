import { FileImage, FileText } from "lucide-react";
import type { TreeNode } from "@ui/desktop/tree";
import type { FileEntry } from "../components/file-item";
import { FILES_BROKEN, FILES_PICTURES } from "./files-pictures";

/** 一个文件夹里的东西 */
export const FILES_LIST: readonly FileEntry[] = [
  { key: "attachments", name: "附件", detail: "6 项", folder: true },
  { key: "drafts", name: "旧的草稿", detail: "12 项", folder: true },
  { key: "locked", name: "没有权限的文件夹", detail: "3 项", folder: true, disabled: true },
  { key: "first", name: "第一次会议.md", detail: "86 KB" },
  { key: "second", name: "第二次会议.md", detail: "64 KB" },
  { key: "record", name: "录音.m4a", detail: "24 MB" },
  { key: "board", name: "白板照片.png", detail: "3.1 MB", src: FILES_PICTURES.noon },
  { key: "group", name: "合影.png", detail: "6.1 MB", src: FILES_PICTURES.dusk },
  { key: "broken", name: "没加载出来.png", detail: "2 MB", src: FILES_BROKEN },
  { key: "agenda", name: "议程.md", detail: "12 KB" },
  { key: "slides", name: "演示.pptx", detail: "5.2 MB" },
  {
    key: "long",
    name: "2026 年第四季度产品发布会现场录像（未剪辑完整版本）.mp4",
    detail: "1.8 GB",
  },
];

/** 用来看几千项卡不卡 */
export const FILES_MANY: readonly FileEntry[] = Array.from({ length: 3000 }, (_, index) => ({
  key: `many-${index}`,
  name: `扫描件 ${String(index + 1).padStart(4, "0")}.pdf`,
  detail: `${80 + ((index * 37) % 900)} KB`,
}));

const TITLES = ["清晨", "正午", "傍晚", "雪天"];
const SOURCES = Object.values(FILES_PICTURES);

/** 按月分的照片 */
export const FILES_PHOTOS = [12, 11, 10].map((month, group) => ({
  title: `${month}月`,
  detail: `${[9, 14, 6][group]} 张`,
  items: Array.from({ length: [9, 14, 6][group] ?? 0 }, (_, index) => ({
    key: `${month}-${index}`,
    label: `${TITLES[(index + group) % 4]} ${index + 1}`,
    date: `${month}-${String(28 - index * 2).padStart(2, "0")}`,
    src: SOURCES[(index + group) % 4] ?? null,
  })),
}));

export const FILES_TREE: readonly TreeNode[] = [
  {
    key: "project",
    label: "项目资料",
    children: [
      {
        key: "meetings",
        label: "会议记录",
        children: [
          { key: "tree-first", label: "第一次会议.md", icon: FileText },
          { key: "tree-second", label: "第二次会议.md", icon: FileText },
        ],
      },
      {
        key: "design",
        label: "设计稿",
        children: [{ key: "home", label: "首页.png", icon: FileImage }],
      },
      { key: "readme", label: "说明.md", icon: FileText },
    ],
  },
  {
    key: "archive",
    label: "归档",
    children: [{ key: "old", label: "去年的合同.pdf", icon: FileText }],
  },
  { key: "empty", label: "空的文件夹", folder: true, children: [] },
  { key: "private", label: "没有权限", folder: true, disabled: true },
];
