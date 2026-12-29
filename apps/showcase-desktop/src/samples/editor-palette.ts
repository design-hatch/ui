import {
  CalendarPlus,
  FileSpreadsheet,
  FileText,
  Folder,
  Image,
  Keyboard,
  Languages,
  Moon,
  Power,
  RefreshCw,
} from "lucide-react";
import type { CommandItem } from "@/components/ui/command-palette";
import type { ScreenName } from "../layouts/names";

/** 点了去哪一屏 */
export type PaletteSample = CommandItem & { screen: ScreenName };

const PLACE = "项目资料";
export const PALETTE_FILES: readonly PaletteSample[] = [
  {
    value: "meetings",
    label: "会议记录",
    detail: PLACE,
    icon: Folder,
    keywords: "huiyijilu hyjl",
    screen: "内容_文件管理",
  },
  {
    value: "first",
    label: "第一次会议.md",
    detail: "会议记录",
    icon: FileText,
    keywords: "diyicihuiyi dychy",
    screen: "内容_详情",
  },
  {
    value: "plan",
    label: "项目计划",
    detail: PLACE,
    icon: FileText,
    keywords: "xiangmujihua xmjh",
    screen: "编辑器_文档",
  },
  {
    value: "budget",
    label: "预算表",
    detail: PLACE,
    icon: FileSpreadsheet,
    keywords: "yusuanbiao ysb",
    screen: "内容_详情",
  },
  {
    value: "cover",
    label: "封面图.png",
    detail: "设计稿",
    icon: Image,
    keywords: "fengmiantu fmt",
    screen: "内容_详情",
  },
  {
    value: "poster",
    label: "海报.png",
    detail: "设计稿",
    icon: Image,
    keywords: "haibao hb",
    screen: "编辑器_画布",
  },
  {
    value: "drafts",
    label: "设计稿",
    detail: PLACE,
    icon: Folder,
    keywords: "shejigao sjg",
    screen: "异常_没有权限",
  },
  {
    value: "pictures",
    label: "活动照片",
    detail: PLACE,
    icon: Folder,
    keywords: "huodongzhaopian hdzp",
    screen: "内容_媒体库",
  },
];

export const PALETTE_COMMANDS: readonly PaletteSample[] = [
  {
    value: "new-meeting",
    label: "新建会议记录",
    icon: CalendarPlus,
    keywords: "xinjianhuiyijilu xjhyjl",
    screen: "编辑器_文档",
  },
];

export const PALETTE_SETTINGS: readonly PaletteSample[] = [
  {
    value: "set-startup",
    label: "开机时启动",
    detail: "偏好设置 / 常规",
    icon: Power,
    keywords: "kaijishiqidong kjsqd qidong",
    screen: "偏好设置_常规",
  },
  {
    value: "set-language",
    label: "语言和地区",
    detail: "偏好设置 / 常规",
    icon: Languages,
    keywords: "yuyanhediqu yyhdq diqu",
    screen: "偏好设置_常规",
  },
  {
    value: "set-update",
    label: "自动更新",
    detail: "偏好设置 / 常规",
    icon: RefreshCw,
    keywords: "zidonggengxin zdgx gengxin",
    screen: "偏好设置_常规",
  },
  {
    value: "set-keys",
    label: "快捷键",
    detail: "偏好设置",
    icon: Keyboard,
    keywords: "kuaijiejian kjj",
    screen: "偏好设置_快捷键",
  },
  {
    value: "set-look",
    label: "外观",
    detail: "偏好设置",
    icon: Moon,
    keywords: "waiguan wg shense qianse",
    screen: "偏好设置_常规",
  },
];
