import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { FormItem } from "@/components/ui/form-item";
import { TextField } from "@/components/ui/text-field";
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
  const { leave, guard } = useLeaveGuard(Boolean(name.trim() || description.trim()), close, {
    description: "角色还没有新建，关闭后填好的内容会丢失。",
  });
  const nameError = checked ? roleNameError(roles, name) : undefined;
  const long =
    Array.from(description.trim()).length > DESCRIPTION_MAX
      ? `说明最多 ${DESCRIPTION_MAX} 个字`
      : undefined;
  const submit = async () => {
    setChecked(true);
    if (busy || roleNameError(roles, name) || long) return;
    setBusy(true);
    const reason = await attempt(() =>
      onCreate({ name: name.trim(), description: description.trim() }),
    );
    setBusy(false);
    if (reason) setFailure(reason);
    else close();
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
      onSubmit={submit}
      focusAfterClose={focusAfterClose}
      footer={
        <>
          <Button variant="outline" disabled={busy} onClick={leave}>
            取消
          </Button>
          <Button type="submit" loading={busy}>
            新建
          </Button>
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
