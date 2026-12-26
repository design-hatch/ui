import { Building2, Store } from "lucide-react";
import type { Org } from "@/components/ui/org-switcher";
import type { JoinedOrg } from "../layouts/choose-org";

/** 登录的人和他加入的组织，框架的侧边菜单和顶部栏都用它 */
export const ACCOUNT = { name: "张三", role: "管理员", email: "zhangsan@example.com" };

export const ORGS: readonly Org[] = [
  { id: "one", name: "组织名称", plan: "专业版" },
  { id: "two", name: "组织二", plan: "标准版" },
  { id: "three", name: "组织三", plan: "标准版" },
];

/** 选择组织那一屏用的，id 和上面是同一组。第一个的名称两边不一样，都照设计稿写 */
export const JOINED: readonly JoinedOrg[] = [
  { id: "one", name: "组织一", members: 128, last: true },
  { id: "two", name: "组织二", members: 36, icon: Building2 },
  { id: "three", name: "组织三", members: 8, icon: Store },
];
