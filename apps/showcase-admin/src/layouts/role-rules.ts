// 角色能做什么的规则，不依赖界面，测试直接加载这个文件。界面在 role-permissions.tsx

export type RoleAction = "view" | "create" | "edit" | "remove" | "export";
/** 按表头的先后排，存的时候也按它排 */
export const ROLE_ACTIONS: readonly { value: RoleAction; label: string }[] = [
  { value: "view", label: "查看" },
  { value: "create", label: "新建" },
  { value: "edit", label: "编辑" },
  { value: "remove", label: "删除" },
  { value: "export", label: "导出" },
];

export type DataScope = "all" | "department" | "own";
export type RoleModule = { id: string; name: string };

export type Permissions = {
  /** 每个模块能做哪些，键是模块的 id。一项都没有的可以不写 */
  grants: Readonly<Record<string, readonly RoleAction[]>>;
  /** 能看到哪些数据 */
  scope: DataScope;
};

export type Role = {
  id: string;
  name: string;
  /** 一句话说明能做什么，写在左边的名称下面 */
  description?: string;
  permissions: Permissions;
  /** 不能修改、也不能删除的写原因，例如内置的管理员 */
  locked?: string;
};

const grantsOf = ({ grants }: Permissions, module: string) => grants[module] ?? [];

export const isGranted = (permissions: Permissions, module: string, action: RoleAction) =>
  grantsOf(permissions, module).includes(action);

/** 看都看不到，就谈不上新建、编辑，所以没有“查看”时后面几项不能勾 */
export const canGrant = (permissions: Permissions, module: string, action: RoleAction) =>
  action === "view" || isGranted(permissions, module, "view");

/** 勾上或去掉一项。去掉“查看”时，这个模块的其他几项一起去掉 */
export function grant(
  permissions: Permissions,
  module: string,
  action: RoleAction,
  checked: boolean,
): Permissions {
  if (checked && !canGrant(permissions, module, action)) return permissions;
  const had = grantsOf(permissions, module);
  const next = ROLE_ACTIONS.map(({ value }) => value).filter((value) => {
    if (value === action) return checked;
    return had.includes(value) && (checked || action !== "view");
  });
  return { ...permissions, grants: { ...permissions.grants, [module]: next } };
}

/** 改了几处：每一项勾选算一处，能看到哪些数据算一处 */
export function countChanges(modules: readonly RoleModule[], from: Permissions, to: Permissions) {
  const changed = modules.flatMap(({ id }) =>
    ROLE_ACTIONS.filter(({ value }) => isGranted(from, id, value) !== isGranted(to, id, value)),
  );
  return changed.length + (from.scope === to.scope ? 0 : 1);
}

export const ROLE_NAME_MAX = 20;

/** 角色的名称哪里不对，没有问题时是 undefined */
export function roleNameError(roles: readonly Role[], name: string): string | undefined {
  const own = name.trim();
  if (!own) return "请输入角色名称";
  if (Array.from(own).length > ROLE_NAME_MAX) return `角色名称最多 ${ROLE_NAME_MAX} 个字`;
  if (roles.some((role) => role.name === own)) return `已经有“${own}”了，换一个名称`;
  return undefined;
}

/**
 * 删掉一个角色以后：剩下哪些，每个几个人在用，接着看哪一个。
 * 还有人在用时 to 是他们换成的角色，接着看它；没有人在用的，看补上来的那一个
 */
export function removeRole(
  roles: readonly Role[],
  users: Readonly<Record<string, number>>,
  role: Role,
  to: Role | undefined,
) {
  const at = roles.findIndex(({ id }) => id === role.id);
  const rest = roles.filter(({ id }) => id !== role.id);
  const { [role.id]: moved = 0, ...others } = users;
  return {
    roles: rest,
    users: to ? { ...others, [to.id]: (others[to.id] ?? 0) + moved } : others,
    next: to ?? rest[Math.min(at, rest.length - 1)],
    moved,
  };
}

/** 复制出来的叫什么：编辑者 副本、编辑者 副本 2。太长的把原来的名称截短 */
export function copyName(roles: readonly Role[], name: string): string {
  for (let index = 1; ; index += 1) {
    const tail = index === 1 ? " 副本" : ` 副本 ${index}`;
    const next =
      Array.from(name)
        .slice(0, ROLE_NAME_MAX - tail.length)
        .join("") + tail;
    if (!roles.some((role) => role.name === next)) return next;
  }
}
