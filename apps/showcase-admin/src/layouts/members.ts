export type MemberRole = "管理员" | "成员" | "访客";
export const MEMBER_ROLES: readonly MemberRole[] = ["管理员", "成员", "访客"];

export type Member = {
  id: string;
  name: string;
  email: string;
  /** 职位 */
  title: string;
  role: MemberRole;
  enabled: boolean;
  /** 哪天加入的 */
  joined: string;
  /** 直接在哪个部门里，值是部门的 id */
  department: string;
};

export type Department = {
  id: string;
  name: string;
  children?: readonly Department[];
};

/** 从上到下找一个部门 */
export function findDepartment(
  departments: readonly Department[],
  id: string,
): Department | undefined {
  for (const one of departments) {
    const found = one.id === id ? one : findDepartment(one.children ?? [], id);
    if (found) return found;
  }
  return undefined;
}

/** 这个部门和它下面所有部门的 id */
export const withBelow = ({ id, children = [] }: Department): string[] => [
  id,
  ...children.flatMap(withBelow),
];

/** 姓名或邮箱里有这几个字，不分大小写 */
export const matchesPerson = (
  { name, email }: { name: string; email: string },
  keyword: string,
): boolean => {
  const text = keyword.trim().toLowerCase();
  return name.toLowerCase().includes(text) || email.toLowerCase().includes(text);
};
