import { useRef, useState } from "react";
import { Dialog, DialogClose, DialogSubmit } from "@ui/admin/dialog";
import { FormItem } from "@ui/admin/form-item";
import { TextField } from "@ui/admin/text-field";
import { attempt, type Request } from "./attempt";
import { useLeaveGuard } from "./leave-dialog";

const MAX = 12;

/** 把现在的条件存成新视图：起个名字。没存成时原因写在名称下面，填的字还在 */
export function NewViewDialog({
  open,
  onOpenChange,
  taken,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 已经有的名称，不能重复 */
  taken: readonly string[];
  onCreate: Request<[name: string]>;
}) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const change = (next: string) => {
    setName(next);
    setError(undefined);
  };
  const close = () => {
    onOpenChange(false);
    change("");
  };
  const { leave, submitting, guard } = useLeaveGuard(name.trim() !== "", close);
  const submit = async () => {
    if (busy) return false;
    const label = name.trim();
    const wrong = !label
      ? "请输入视图名称"
      : label.length > MAX
        ? `最多 ${MAX} 个字，去掉几个`
        : taken.includes(label) && `已经有“${label}”了，换一个名称`;
    if (wrong) {
      setError(wrong);
      input.current?.focus();
      return false;
    }
    setBusy(true);
    const reason = await attempt(() => onCreate(label));
    setBusy(false);
    if (!reason) return true;
    setError(reason);
    return false;
  };
  return (
    <Dialog
      open={open}
      onOpenChange={leave}
      title="新建视图"
      busy={busy}
      onSubmit={submitting(submit)}
      actions={
        <>
          <DialogClose>取消</DialogClose>
          <DialogSubmit>保存</DialogSubmit>
        </>
      }
    >
      <FormItem
        label="视图名称"
        required
        description="现在的筛选、排序和列设置会一起存下来"
        error={error}
      >
        <TextField
          ref={input}
          placeholder="例如：本周到期"
          value={name}
          onValueChange={change}
          readOnly={busy}
        />
      </FormItem>
      {guard}
    </Dialog>
  );
}
