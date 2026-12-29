import type { ScreenName } from "../layouts/names";
import type { Notice } from "../layouts/notices";

/** 到了那一屏打开哪个会话、选中哪个文件 */
type Target = { conversation?: string; file?: string };
type Row = Omit<Notice, "id"> & { to: ScreenName; open?: Target };

/** 设计稿“会话_通知中心”里的六条，和点了各去哪一屏、打开什么 */
const ROWS: readonly Row[] = [
  {
    who: "李四",
    did: "评论了会议记录",
    detail: "第二部分的数据要再核对一下。",
    at: "2026-12-23 14:28",
    unread: true,
    about: "评论:会议记录",
    to: "内容_详情",
  },
  {
    who: "赵六",
    did: "把报名表交给你",
    detail: "请在周五前核对",
    at: "2026-12-23 11:40",
    unread: true,
    about: "交接:报名表",
    to: "内容_详情",
  },
  {
    who: "赵六",
    did: "提到了你",
    detail: "@张三 雨天用旁边的室内可以吗？",
    at: "2026-12-23 10:12",
    unread: true,
    about: "提到:市集筹备组",
    to: "会话_聊天",
    open: { conversation: "market" },
  },
  {
    who: "周八",
    did: "加入了旧书交换",
    detail: "现在一共 12 人",
    at: "2026-12-22 16:35",
    unread: false,
    about: "加入:旧书交换",
    to: "会话_聊天",
    open: { conversation: "books" },
  },
  {
    who: "孙七",
    did: "分享了活动照片",
    detail: "48 张",
    at: "2026-12-22 10:08",
    unread: false,
    about: "分享:活动照片",
    to: "内容_媒体库",
  },
  {
    who: "李四",
    did: "更新了发布清单",
    detail: "项目计划",
    at: "2026-12-17 10:12",
    unread: false,
    about: "更新:发布清单",
    to: "主窗口_带检查器",
    open: { file: "plan/发布清单.md" },
  },
];

export const NOTICES: readonly Notice[] = ROWS.map(
  ({ to: _to, open: _open, ...notice }, index) => ({
    ...notice,
    id: `notice-${index + 1}`,
  }),
);

/** 点了去哪一屏，到了打开什么 */
export const noticeTarget = (about: string): { to: ScreenName; open?: Target } | undefined =>
  ROWS.find((row) => row.about === about);
