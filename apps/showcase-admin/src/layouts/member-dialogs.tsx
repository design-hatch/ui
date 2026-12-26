import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { FormItem } from "@/components/ui/form-item";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import type { TreeNode } from "@/components/ui/tree";
import { TreeSelectField } from "@/components/ui/tree-select-panel";
import { attempt, type Request } from "./attempt";
import { useLeaveGuard } from "./leave-dialog";
import { type Member, MEMBER_ROLES, type MemberRole } from "./members";
import { ADMIN, type OrgPerson } from "./people.ts";

type Focus = () => HTMLElement | null | undefined;

/** 几位都在同一个部门时是那个部门：一开始就停在它上面，点开的树也展开到这里 */
const sharedDepartment = (members: readonly Member[]) => {
  const [first] = members;
  return first && members.every(({ department }) => department === first.department)
    ? first.department
    : null;
};

/** 移到别的部门，一次能移几位 */
export function MoveMembersDialog({
  members,
  nodes,
  onClose,
  onMove,
  focusAfterClose,
}: {
  /** 要移的几位，空的时候对话框是关着的 */
  members: readonly Member[];
  nodes: readonly TreeNode[];
  onClose: () => void;
  onMove: Request<[members: readonly Member[], department: string]>;
  focusAfterClose: Focus;
}) {
  // 离开的动画播完之前，标题还是刚才那几位
  const [shown, setShown] = useState(members);
  const [target, setTarget] = useState(() => sharedDepartment(members));
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  if (members.length > 0 && members !== shown) {
    setShown(members);
    setTarget(sharedDepartment(members));
    setError(undefined);
  }
  const submit = async () => {
    if (busy) return;
    if (!target) return setError("请选择部门");
    if (shown.every(({ department }) => department === target))
      return setError("已经在这个部门里了，换一个");
    setBusy(true);
    const reason = await attempt(() => onMove(shown, target));
    setBusy(false);
    if (reason) setError(reason);
    else onClose();
  };
  return (
    <Dialog
      open={members.length > 0}
      onOpenChange={onClose}
      title={shown.length === 1 ? `移动“${shown[0]?.name}”` : `移动 ${shown.length} 位成员`}
      busy={busy}
      onSubmit={submit}
      focusAfterClose={focusAfterClose}
      footer={
        <>
          <Button variant="outline" disabled={busy} onClick={onClose}>
            取消
          </Button>
          <Button type="submit" loading={busy}>
            移动
          </Button>
        </>
      }
    >
      <FormItem label="移到哪个部门" required error={error}>
        <TreeSelectField
          nodes={nodes}
          value={target}
          onValueChange={(next) => {
            setTarget(next);
            setError(undefined);
          }}
          placeholder="选择部门"
          searchPlaceholder="搜索部门"
          disabled={busy}
        />
      </FormItem>
    </Dialog>
  );
}

const ROLES = MEMBER_ROLES.map((role) => ({ value: role, label: role }));

/** 改一位成员的职位和角色 */
export function EditMemberDialog({
  member,
  onClose,
  onSave,
  focusAfterClose,
}: {
  /** 正在改谁，没有时对话框是关着的 */
  member: Member | undefined;
  onClose: () => void;
  onSave: Request<[member: Member]>;
  focusAfterClose: Focus;
}) {
  const [shown, setShown] = useState(member);
  const [title, setTitle] = useState(member?.title ?? "");
  const [role, setRole] = useState<MemberRole>(member?.role ?? "成员");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [opened, setOpened] = useState(member !== undefined);
  // 打开时重新来过；开着的时候别处改了这一位，正在填的不动
  if (opened !== (member !== undefined)) {
    setOpened(member !== undefined);
    if (member) {
      setShown(member);
      setTitle(member.title);
      setRole(member.role);
      setError(undefined);
    }
  }
  const { leave, guard } = useLeaveGuard(
    member !== undefined && (title !== shown?.title || role !== shown.role),
    onClose,
  );
  const submit = async () => {
    if (busy || !member) return;
    if (!title.trim()) return setError("请输入职位");
    setBusy(true);
    const reason = await attempt(() => onSave({ ...member, title: title.trim(), role }));
    setBusy(false);
    if (reason) setError(reason);
    else onClose();
  };
  return (
    <Dialog
      open={member !== undefined}
      onOpenChange={leave}
      title={`编辑“${shown?.name}”`}
      busy={busy}
      onSubmit={submit}
      focusAfterClose={focusAfterClose}
      footer={
        <>
          <Button variant="outline" disabled={busy} onClick={leave}>
            取消
          </Button>
          <Button type="submit" loading={busy}>
            保存
          </Button>
        </>
      }
    >
      <FormItem label="职位" required error={error}>
        <TextField
          value={title}
          onValueChange={(next) => {
            setTitle(next);
            setError(undefined);
          }}
          readOnly={busy}
        />
      </FormItem>
      <FormItem label="角色" required>
        <SelectField options={ROLES} value={role} onValueChange={setRole} disabled={busy} />
      </FormItem>
      {guard}
    </Dialog>
  );
}

/** 改一位成员的部门和角色，整个组织的成员页用 */
export function EditPersonDialog({
  person,
  departments,
  roles,
  self,
  onClose,
  onSave,
  focusAfterClose,
}: {
  /** 正在改谁，没有时对话框是关着的 */
  person: OrgPerson | undefined;
  departments: readonly string[];
  roles: readonly string[];
  /** 改的就是登录的人：角色不能自己换 */
  self: boolean;
  onClose: () => void;
  onSave: Request<[person: OrgPerson]>;
  focusAfterClose: Focus;
}) {
  const [shown, setShown] = useState(person);
  const [department, setDepartment] = useState(person?.department ?? "");
  const [role, setRole] = useState(person?.role ?? "");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [opened, setOpened] = useState(person !== undefined);
  if (opened !== (person !== undefined)) {
    setOpened(person !== undefined);
    if (person) {
      setShown(person);
      setDepartment(person.department);
      setRole(person.role);
      setError(undefined);
    }
  }
  const { leave, guard } = useLeaveGuard(
    person !== undefined && (department !== shown?.department || role !== shown.role),
    onClose,
  );
  const submit = async () => {
    if (busy || !person) return;
    setBusy(true);
    const reason = await attempt(() => onSave({ ...person, department, role }));
    setBusy(false);
    if (reason) setError(reason);
    else onClose();
  };
  const options = (names: readonly string[]) => names.map((name) => ({ value: name, label: name }));
  return (
    <Dialog
      open={person !== undefined}
      onOpenChange={leave}
      title={`编辑“${shown?.name}”`}
      busy={busy}
      onSubmit={submit}
      focusAfterClose={focusAfterClose}
      footer={
        <>
          <Button variant="outline" disabled={busy} onClick={leave}>
            取消
          </Button>
          <Button type="submit" loading={busy}>
            保存
          </Button>
        </>
      }
    >
      <FormItem label="部门" required>
        <SelectField
          options={options(departments)}
          value={department}
          onValueChange={setDepartment}
          disabled={busy}
        />
      </FormItem>
      <FormItem
        label="角色"
        required
        error={error}
        description={
          self
            ? "不能换掉自己的角色，请让别的管理员来改。"
            : role === ADMIN && shown?.role !== ADMIN
              ? "管理员能看到全部内容，也能修改设置和别人的权限。"
              : undefined
        }
      >
        <SelectField
          options={options(roles)}
          value={role}
          onValueChange={(next) => {
            setRole(next);
            setError(undefined);
          }}
          disabled={busy || self}
        />
      </FormItem>
      {guard}
    </Dialog>
  );
}
