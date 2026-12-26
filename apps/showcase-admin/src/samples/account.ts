import type { Org } from "@/components/ui/org-switcher";

/** 登录的人和他加入的组织，框架的侧边菜单和顶部栏都用它 */
export const ACCOUNT = { name: "张三", role: "管理员", email: "zhangsan@example.com" };

export const ORGS: readonly Org[] = [
  { id: "main", name: "组织名称", plan: "专业版" },
  { id: "branch", name: "华东分公司", plan: "标准版" },
];
