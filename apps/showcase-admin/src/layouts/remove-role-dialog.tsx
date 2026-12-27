import { type RefObject, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { FormItem } from "@/components/ui/form-item";
import { SelectField } from "@/components/ui/select-field";
import { toast } from "@/components/ui/toast";
import { attempt, type Request } from "./attempt";
import type { Role } from "./role-rules.ts";

export type RemovingRole = {
  role: Role;
  /** 几个人在用 */
  inUse: number;
  /** 一打开就选好换成哪个角色，值是 id */
  to?: string;
};

/** 删除角色：还有人在用时，先选好他们换成哪个才能删；没有人在用就只问一声 */
export function RemoveRoleDialog({
  target,
  roles,
  onClose,
  onRemove,
  focusAfterRemove,
}: {
  /** 正在删哪一个，没有时对话框是关着的 */
  target: RemovingRole | undefined;
  roles: readonly Role[];
  onClose: () => void;
  /** 没有人在用时，to 是空的 */
  onRemove: Request<[role: Role, to: Role | undefined]>;
  /** 删掉以后焦点放到哪里 */
  focusAfterRemove: RefObject<HTMLElement | null>;
}) {
  // 离开的动画播完之前，里面还是刚才那一个
  const [shown, setShown] = useState(target);
  const [to, setTo] = useState(target?.to ?? null);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [removed, setRemoved] = useState(false);
  if (target && target !== shown) {
    setShown(target);
    setTo(target.to ?? null);
    setError(undefined);
    setRemoved(false);
  }
  if (!shown) return null;

  const { role, inUse } = shown;
  const title = `删除“${role.name}”？`;
  if (inUse === 0)
    return (
      <ConfirmDialog
        open={target !== undefined}
        onOpenChange={onClose}
        type="danger"
        title={title}
        description="还没有人在用这个角色。删除后不能恢复。"
        confirmLabel="删除"
        onConfirm={async () => {
          const reason = await attempt(() => onRemove(role, undefined));
          if (reason) toast.error(`没有删除：${reason}`);
          return !reason;
        }}
        focusAfterConfirm={focusAfterRemove}
      />
    );

  const others = roles.filter(({ id }) => id !== role.id);
  const next = others.find(({ id }) => id === to);
  const submit = async () => {
    if (busy) return;
    if (!next) return setError("请选择角色");
    setBusy(true);
    const reason = await attempt(() => onRemove(role, next));
    setBusy(false);
    if (reason) return setError(`没有删除：${reason}`);
    setRemoved(true);
    onClose();
  };
  return (
    <Dialog
      open={target !== undefined}
      onOpenChange={onClose}
      title={title}
      busy={busy}
      onSubmit={submit}
      focusAfterClose={() => (removed ? focusAfterRemove.current : undefined)}
      footer={
        <>
          <Button variant="outline" disabled={busy} onClick={onClose}>
            取消
          </Button>
          <Button type="submit" variant="danger-solid" loading={busy}>
            删除
          </Button>
        </>
      }
    >
      <p className="text-ui-md text-ui-text-secondary">
        还有 {inUse} 人在用这个角色，先给他们换一个。删除后不能恢复。
      </p>
      <FormItem
        label={`这 ${inUse} 人换成`}
        required
        error={error}
        description={
          next?.locked
            ? `“${next.name}”能看到全部内容，也能修改设置和别人的权限。换完立即生效。`
            : "换完立即生效，他们会收到通知。"
        }
      >
        <SelectField
          options={others.map(({ id, name, description }) => ({
            value: id,
            label: name,
            description,
          }))}
          value={to}
          onValueChange={(id) => {
            setTo(id);
            setError(undefined);
          }}
          placeholder="选择角色"
          disabled={busy}
        />
      </FormItem>
    </Dialog>
  );
}
