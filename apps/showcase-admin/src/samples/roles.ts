import {
  type Permissions,
  type Role,
  ROLE_ACTIONS,
  type RoleAction,
  type RoleModule,
} from "../layouts/role-rules";
import { PEOPLE } from "./people";

export const ROLE_MODULES: readonly RoleModule[] = [
  { id: "contents", name: "内容" },
  { id: "categories", name: "分类" },
  { id: "people", name: "成员" },
  { id: "reports", name: "报表" },
  { id: "settings", name: "设置" },
  { id: "logs", name: "操作日志" },
];

const EVERYTHING = ROLE_ACTIONS.map(({ value }) => value);
const VIEW: readonly RoleAction[] = ["view"];
const ALL: Permissions = {
  grants: Object.fromEntries(ROLE_MODULES.map(({ id }) => [id, EVERYTHING])),
  scope: "all",
};

export const ROLES: readonly Role[] = [
  {
    id: "admin",
    name: "管理员",
    description: "全部权限，不能修改",
    permissions: ALL,
    locked: "管理员始终有全部权限，不能修改。要收回某个人的权限，到“全部成员”里给对方换一个角色。",
  },
  {
    id: "editor",
    name: "编辑者",
    description: "新建和修改内容",
    permissions: {
      grants: {
        contents: ["view", "create", "edit", "export"],
        categories: ["view", "create", "edit"],
        people: VIEW,
        reports: ["view", "export"],
      },
      scope: "department",
    },
  },
  {
    id: "viewer",
    name: "查看者",
    description: "只能查看",
    permissions: {
      grants: { contents: VIEW, categories: VIEW, reports: VIEW },
      scope: "department",
    },
  },
  {
    id: "finance",
    name: "财务",
    description: "查看金额、导出报表",
    permissions: {
      grants: { contents: ["view", "export"], reports: ["view", "export"] },
      scope: "all",
    },
  },
  {
    id: "reviewer",
    name: "审核员",
    description: "审批和发布内容",
    permissions: {
      grants: { contents: ["view", "edit"], categories: VIEW, logs: VIEW },
      scope: "all",
    },
  },
];

/** 每个角色几个人在用，从成员里数，键是角色的 id */
export const ROLE_USERS: Readonly<Record<string, number>> = Object.fromEntries(
  ROLES.map(({ id, name }) => [id, PEOPLE.filter(({ role }) => role === name).length]),
);
