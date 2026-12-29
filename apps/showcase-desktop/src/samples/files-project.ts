import floorPlan from "../assets/photos/floor-plan.jpg";
import { KB, MB } from "../layouts/file-size";
import type { Project } from "../layouts/project-detail";
import { PEOPLE } from "./people";

/** 周末市集，照“内容_详情” */
export const PROJECT: Project = {
  name: "周末市集",
  status: "running",
  starred: false,
  notify: true,
  description:
    "在街角的小广场办一场半天的市集，二十个摊位，主要是手工和旧物。提前两周开放报名，当天上午布置，下午两点开始。",
  owner: "李四",
  facts: [
    { label: "时间", value: "12月26日 14:00" },
    { label: "地点", value: "街角小广场" },
    { label: "创建", value: "12月10日" },
    { label: "修改", value: "今天 09:12" },
  ],
  todos: [
    { id: "venue", text: "确认场地和电源", done: true },
    { id: "forms", text: "整理报名表", done: true },
    { id: "notice", text: "通知摊主进场时间", done: false },
    { id: "rain", text: "准备雨天的备用方案", done: false },
  ],
  files: [
    { id: "floor-plan", name: "场地平面图.png", size: 3.4 * MB, src: floorPlan, attached: true },
    { id: "sign-up", name: "报名表.csv", size: 210 * KB, attached: true },
    { id: "budget", name: "预算表.csv", size: 1.1 * MB },
    { id: "materials", name: "物料清单.csv", size: 30 * KB },
    { id: "checklist", name: "发布清单.md", size: 48 * KB },
  ],
  members: [...PEOPLE, "吴九", "郑十"].map((name) => ({
    name,
    role: name === "李四" ? "负责人" : name === "张三" ? "管理员" : "成员",
  })),
  activity: [
    { id: "todos", who: "李四", what: "补充了两条待办", when: "09:12" },
    { id: "upload", who: "王五", what: "上传了场地平面图", when: "昨天" },
    { id: "time", who: "张三", what: "改了时间", when: "12月20日" },
    { id: "join", who: "赵六", what: "加入了项目", when: "12月15日" },
    { id: "form", who: "孙七", what: "上传了报名表", when: "12月14日" },
    { id: "create", who: "张三", what: "创建了项目", when: "12月10日" },
  ],
};
