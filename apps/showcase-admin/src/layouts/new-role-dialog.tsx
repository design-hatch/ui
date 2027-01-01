import { useState } from "react";
import { Dialog, DialogClose, DialogSubmit } from "@ui/admin/dialog";
import { FormItem } from "@ui/admin/form-item";
import { TextField } from "@ui/admin/text-field";
import { attempt, type Request } from "./attempt";
import { useLeaveGuard } from "./leave-dialog";
import { type Role, roleNameError } from "./role-rules.ts";

export type NewRole = { name: string; description: string };

const NOTHING: NewRole = { name: "", description: "" };
const DESCRIPTION_MAX = 30;

/** 新建角色：先起名，建好以后回到页面里勾选权限 */
export function NewRoleDialog({
  open,
  onOpenChange,
  roles,
  onCreate,
  focusAfterClose,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 已经有的，不能重名 */
  roles: readonly Role[];
  onCreate: Request<[role: NewRole]>;
  focusAfterClose: () => HTMLElement | null | undefined;
}) {
  const [form, setForm] = useState(NOTHING);
  const [checked, setChecked] = useState(false);
  const [failure, setFailure] = useState<string>();
  const [busy, setBusy] = useState(false);
  const { name, description } = form;

  const close = () => {
    onOpenChange(false);
    setForm(NOTHING);
    setChecked(false);
    setFailure(undefined);
  };
  const { leave, submitting, guard } = useLeaveGuard(
    Boolean(name.trim() || description.trim()),
    close,
    {
      message: "角色还没有新建，关闭后填好的内容会丢失。",
    },
  );
  const nameError = checked ? roleNameError(roles, name) : undefined;
  const long =
    Array.from(description.trim()).length > DESCRIPTION_MAX
      ? `说明最多 ${DESCRIPTION_MAX} 个字`
      : undefined;
  const submit = async () => {
    setChecked(true);
    if (busy || roleNameError(roles, name) || long) return false;
    setBusy(true);
    const reason = await attempt(() =>
      onCreate({ name: name.trim(), description: description.trim() }),
    );
    setBusy(false);
    setFailure(reason);
    return !reason;
  };
  const change = (patch: Partial<NewRole>) => {
    setForm({ ...form, ...patch });
    setFailure(undefined);
  };
  return (
    <Dialog
      open={open}
      onOpenChange={leave}
      title="新建角色"
      busy={busy}
      onSubmit={submitting(submit)}
      focusAfterClose={focusAfterClose}
      actions={
        <>
          <DialogClose>取消</DialogClose>
          <DialogSubmit>新建</DialogSubmit>
        </>
      }
    >
      <FormItem
        label="名称"
        required
        error={nameError ?? failure}
        description="建好以后，再勾选这个角色能做什么。"
      >
        <TextField
          placeholder="例如 实习编辑"
          value={name}
          onValueChange={(next) => change({ name: next })}
          disabled={busy}
        />
      </FormItem>
      <FormItem label="说明" error={long}>
        <TextField
          placeholder="一句话写清能做什么"
          value={description}
          onValueChange={(next) => change({ description: next })}
          disabled={busy}
        />
      </FormItem>
      {guard}
    </Dialog>
  );
}
