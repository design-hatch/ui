import { Users } from "lucide-react";
import type { TreeNode } from "@/components/ui/tree";

/** 设计稿“树”里的部门 */
export const DEPARTMENT_TREE: readonly TreeNode[] = [
  {
    value: "hq",
    label: "总部",
    count: 128,
    children: [
      {
        value: "product",
        label: "产品部",
        count: 36,
        children: [
          { value: "design", label: "设计组", icon: Users, count: 9 },
          { value: "dev", label: "研发组", icon: Users, count: 27 },
        ],
      },
      {
        value: "operation",
        label: "运营部",
        count: 48,
        children: [
          { value: "content", label: "内容组", icon: Users, count: 20 },
          { value: "service", label: "客服组", icon: Users, count: 28 },
        ],
      },
      {
        value: "finance",
        label: "财务部",
        count: 12,
        children: [{ value: "tax", label: "税务组", icon: Users, count: 4 }],
      },
      { value: "archive", label: "已撤销的部门", count: 0, disabled: true },
    ],
  },
];

/** 去掉数量，用在选择面板里 */
export const withoutCount = (nodes: readonly TreeNode[]): TreeNode[] =>
  nodes.map(({ count: _, children, ...node }) => ({
    ...node,
    ...(children && { children: withoutCount(children) }),
  }));
