import type { Todo } from "../layouts/todos";

export const TODOS: readonly Todo[] = [
  { id: "notes", text: "整理会议记录", done: false },
  { id: "reply", text: "回复活动邮件", done: false },
  { id: "venue", text: "确认场地时间", done: false },
  { id: "flowers", text: "买一束花", done: false },
  { id: "release", text: "更新发布清单", done: true },
  { id: "photos", text: "备份照片", done: true },
];
