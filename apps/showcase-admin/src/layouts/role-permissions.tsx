import { Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cx, focusInner } from "@/components/ui/lib";
import { PageHeader } from "@/components/ui/page-header";
import { Radio, RadioGroup } from "@/components/ui/radio";
import { Table, type TableColumn } from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { attempt, type Request } from "./attempt";
import { useSwitchGuard, useUnsaved } from "./leave-dialog";
import { type NewRole, NewRoleDialog } from "./new-role-dialog";
import { RemoveRoleDialog, type RemovingRole } from "./remove-role-dialog";
import {
  canGrant,
  copyName,
  countChanges,
  grant,
  isGranted,
  type Permissions,
  removeRole,
  type Role,
  ROLE_ACTIONS,
  type RoleModule,
} from "./role-rules.ts";
import { useHere } from "./use-here";

const SCOPES = [
  { value: "all", label: "全部" },
  { value: "department", label: "本部门" },
  { value: "own", label: "只看自己的" },
] as const;

const NOTHING: Permissions = { grants: {}, scope: "own" };

/** 左边选角色，右边按模块勾选能做什么，点了保存才生效 */
export function RolePermissions({
  roles: firstRoles,
  modules,
  users: firstUsers,
  role: firstRole,
  removing: firstRemoving,
  onSave,
  onCreate,
  onRemove,
  onUnsavedChange,
}: {
  roles: readonly Role[];
  modules: readonly RoleModule[];
  /** 每个角色几个人在用，键是角色的 id */
  users: Readonly<Record<string, number>>;
  /** 打开时看哪个角色，值是 id */
  role: string;
  /** 打开时就在删它，值是要换成的角色的 id */
  removing?: string;
  onSave: Request<[role: Role]>;
  /** 新建、复制 */
  onCreate: Request<[role: Role]>;
  /** 删除。还有人在用时，to 是他们换成的角色 */
  onRemove: Request<[role: Role, to: Role | undefined]>;
  /** 有没有还没保存的修改，换页面时由外面的路由拦 */
  onUnsavedChange?: (unsaved: boolean) => void;
}) {
  const [roles, setRoles] = useState(firstRoles);
  const [users, setUsers] = useState(firstUsers);
  const [currentId, setCurrentId] = useState(firstRole);
  const current = (roles.find(({ id }) => id === currentId) ?? roles[0]) as Role;
  /** 勾到一半的，还没保存 */
  const [draft, setDraft] = useState(current.permissions);
  const [naming, setNaming] = useState(false);
  const [copying, setCopying] = useState(false);
  const made = useRef(0);
  const here = useHere();
  /** 刚新建了一个，关掉对话框以后焦点放到它上面 */
  const fresh = useRef(false);
  const inUse = users[current.id] ?? 0;
  const [removing, setRemoving] = useState<RemovingRole | undefined>(
    firstRemoving === undefined ? undefined : { role: current, inUse, to: firstRemoving },
  );

  const [saving, setSaving] = useState(false);
  const changes = countChanges(modules, current.permissions, draft);
  // 已经交给接口的，离开也会存好，不用拦
  useUnsaved(changes > 0 && !saving, onUnsavedChange);

  /** 左边选中的那一个 */
  const selected = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    selected.current?.scrollIntoView({ block: "nearest" });
  }, [currentId]);

  const show = ({ id, permissions }: Role) => {
    setCurrentId(id);
    setDraft(permissions);
  };
  const { switchTo, guard } = useSwitchGuard(changes > 0, () => setDraft(current.permissions), {
    title: `不保存“${current.name}”的修改？`,
    description: `改了 ${changes} 处还没有保存，继续的话会丢失。`,
  });

  const save = async () => {
    if (saving) return;
    if (changes === 0) return toast.text("没有要保存的修改");
    const saved = { ...current, permissions: draft };
    setSaving(true);
    const reason = await attempt(() => onSave(saved));
    setSaving(false);
    if (reason) return toast.error(`“${saved.name}”没有保存：${reason}`);
    setRoles((before) => before.map((one) => (one.id === saved.id ? saved : one)));
    toast.success(`已保存“${saved.name}”`);
  };
  const restore = () => {
    if (changes === 0) return toast.text("没有修改，不用还原");
    setDraft(current.permissions);
    toast.success("已还原到上次保存的样子");
  };

  /** 建好就换到它，接着勾选 */
  const add = async (role: Omit<Role, "id">) => {
    made.current += 1;
    const created = { ...role, id: `new-${made.current}` };
    const reason = await attempt(() => onCreate(created));
    if (reason) return reason;
    setRoles((before) => [...before, created]);
    show(created);
  };
  const create = async ({ name, description }: NewRole) => {
    const reason = await add({ name, description: description || undefined, permissions: NOTHING });
    if (reason && !here.current) toast.error(`“${name}”没有新建：${reason}`);
    if (reason) return reason;
    fresh.current = true;
    toast.success(`已新建“${name}”，勾选权限后保存`);
  };
  const copy = async () => {
    if (copying) return;
    const name = copyName(roles, current.name);
    setCopying(true);
    const reason = await add({
      name,
      description: current.locked ? undefined : current.description,
      permissions: current.permissions,
    });
    setCopying(false);
    if (reason) toast.error(`没有复制：${reason}`);
    else toast.success(`已复制成“${name}”`);
  };

  const remove = async (role: Role, to: Role | undefined) => {
    const reason = await attempt(() => onRemove(role, to));
    if (reason) return reason;
    const left = removeRole(roles, users, role, to);
    setRoles(left.roles);
    setUsers(left.users);
    if (left.next) show(left.next);
    toast.success(`已删除“${role.name}”${to ? `，${left.moved} 人换成了“${to.name}”` : ""}`);
  };

  const locked = current.locked !== undefined;
  /** 正在保存、正在换到复制出来的角色时，都不能再改 */
  const busy = saving || copying;
  const columns: readonly TableColumn<RoleModule>[] = [
    { key: "name", title: "模块", minWidth: 120, rowHeader: true, render: ({ name }) => name },
    ...ROLE_ACTIONS.map(({ value, label }): TableColumn<RoleModule> => ({
      key: value,
      title: label,
      width: 104,
      align: "center",
      help:
        value === "view" && !locked
          ? "勾了“查看”，后面几项才能勾；去掉“查看”，后面几项会一起去掉"
          : undefined,
      render: ({ id, name }) => (
        <Checkbox
          aria-label={`${name}，${label}`}
          checked={isGranted(draft, id, value)}
          disabled={locked || busy || !canGrant(draft, id, value)}
          onCheckedChange={(checked) => setDraft(grant(draft, id, value, checked))}
        />
      ),
    })),
  ];

  return (
    <>
      <PageHeader
        type="list"
        title="角色权限"
        actions={
          <>
            <Button
              variant="outline"
              loading={copying}
              disabled={saving}
              onClick={() => switchTo(copy)}
            >
              复制
            </Button>
            <Button icon={Plus} disabled={busy} onClick={() => switchTo(() => setNaming(true))}>
              新建角色
            </Button>
          </>
        }
      />
      {/* 手机上放不下两栏：角色横着排成一行，权限在下面 */}
      <div className="flex min-h-0 flex-1 max-md:flex-col">
        <nav
          aria-label="角色"
          className="relative w-70 shrink-0 overflow-y-auto border-r border-ui-border-default p-2 max-md:w-full max-md:overflow-x-auto max-md:border-r-0 max-md:border-b"
        >
          <ul className="flex flex-col gap-1 max-md:w-max max-md:flex-row">
            {roles.map((role) => {
              const active = role.id === current.id;
              return (
                <li key={role.id} className="max-md:w-44">
                  <button
                    ref={active ? selected : undefined}
                    type="button"
                    aria-current={active || undefined}
                    disabled={busy}
                    onClick={() => !active && switchTo(() => show(role))}
                    className={cx(
                      "flex w-full flex-col gap-0.5 rounded-ui-md p-3 text-left transition-colors duration-ui-fast",
                      focusInner,
                      active ? "bg-ui-brand-muted" : "enabled:hover:bg-ui-bg-hover",
                    )}
                  >
                    <span className="flex w-full items-center gap-2">
                      <span
                        className={cx(
                          "min-w-0 flex-1 truncate text-ui-md font-medium",
                          active ? "text-ui-brand-text" : "text-ui-text-primary",
                        )}
                      >
                        {role.name}
                      </span>
                      <span className="shrink-0 text-ui-sm text-ui-text-secondary">
                        {users[role.id] ?? 0} 人
                      </span>
                    </span>
                    <span className="w-full truncate text-ui-sm text-ui-text-secondary">
                      {role.description ?? "还没有说明"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
        <section
          aria-labelledby="role-title"
          className="flex min-w-0 flex-1 flex-col max-md:min-h-0"
        >
          <div className="flex h-14 shrink-0 items-center gap-2 px-5">
            <h2
              id="role-title"
              className="min-w-0 truncate text-ui-lg font-semibold text-ui-text-primary"
            >
              {current.name}
            </h2>
            <p className="shrink-0 text-ui-sm text-ui-text-secondary">
              {inUse > 0 ? `${inUse} 人在用` : "还没有人在用"}
              {inUse > 0 && !locked && <span className="max-md:hidden">，保存后立即生效</span>}
            </p>
            {!locked && (
              <Button
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => setRemoving({ role: current, inUse })}
                className="ml-auto"
              >
                删除角色
              </Button>
            )}
          </div>
          <div className="relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pb-5">
            {current.locked && <Banner tone="info" title={current.locked} />}
            <Table
              bare
              label={`${current.name}的权限`}
              columns={columns}
              rows={modules}
              rowKey={({ id }) => id}
              className="shrink-0"
            />
            <div className="flex flex-col gap-2">
              <h3 className="text-ui-md font-medium text-ui-text-primary">能看到哪些数据</h3>
              <RadioGroup
                aria-label="能看到哪些数据"
                layout="horizontal"
                value={draft.scope}
                onValueChange={(scope) => setDraft({ ...draft, scope })}
                disabled={locked || busy}
              >
                {SCOPES.map(({ value, label }) => (
                  <Radio key={value} value={value}>
                    {label}
                  </Radio>
                ))}
              </RadioGroup>
            </div>
          </div>
          {!locked && (
            <div className="flex h-14 shrink-0 items-center gap-2 border-t border-ui-border-subtle px-5">
              <p
                role="status"
                className="min-w-0 flex-1 truncate text-ui-sm text-ui-text-secondary"
              >
                {changes > 0 &&
                  `改了 ${changes} 处${inUse > 0 ? `，会影响 ${inUse} 人` : "，还没有保存"}`}
              </p>
              <Button variant="outline" disabled={busy} onClick={restore}>
                还原
              </Button>
              <Button loading={saving} disabled={copying} onClick={save}>
                保存
              </Button>
            </div>
          )}
        </section>
      </div>
      <NewRoleDialog
        open={naming}
        onOpenChange={setNaming}
        roles={roles}
        onCreate={create}
        focusAfterClose={() => {
          if (!fresh.current) return undefined;
          fresh.current = false;
          return selected.current;
        }}
      />
      <RemoveRoleDialog
        target={removing}
        roles={roles}
        onClose={() => setRemoving(undefined)}
        onRemove={remove}
        focusAfterRemove={selected}
      />
      {guard}
    </>
  );
}
