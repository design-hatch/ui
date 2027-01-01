import { useState } from "react";
import { Dialog, DialogClose, DialogSubmit } from "@ui/admin/dialog";
import { FormItem } from "@ui/admin/form-item";
import { SelectField } from "@ui/admin/select-field";
import { TextArea } from "@ui/admin/text-area";
import { TextField } from "@ui/admin/text-field";
import { toast } from "@ui/admin/toast";
import { wait } from "./attempt";
import { useLeaveGuard } from "./leave-dialog";

const PARENTS = ["经营", "运营", "市场", "财务"].map((label) => ({ value: label, label }));
const EMPTY = { name: "", parent: null as string | null, note: "" };

/** 新建分类：没填名称时在那一项下面说；填了一半要关先问一声，提交中不能关 */
export function NewCategoryDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [form, setForm] = useState(EMPTY);
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const filled = Boolean(form.name.trim() || form.parent || form.note.trim());
  const error = checked && !form.name.trim() ? "请输入分类名称" : undefined;

  const close = () => {
    onOpenChange(false);
    setForm(EMPTY);
    setChecked(false);
  };
  const { leave, submitting, guard } = useLeaveGuard(filled, close, {
    message: "还没有新建，关闭后填好的内容会丢失。",
  });
  const submit = async () => {
    setChecked(true);
    if (!form.name.trim()) return false;
    setBusy(true);
    await wait(1200);
    setBusy(false);
    toast.success(`已新建“${form.name.trim()}”`);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={leave}
      title="新建分类"
      busy={busy}
      onSubmit={submitting(submit)}
      actions={
        <>
          <DialogClose>取消</DialogClose>
          <DialogSubmit>新建</DialogSubmit>
        </>
      }
    >
      <FormItem label="分类名称" required error={error}>
        <TextField
          placeholder="例如：经营分析"
          value={form.name}
          onValueChange={(name) => setForm({ ...form, name })}
          onClear={() => setForm({ ...form, name: "" })}
          readOnly={busy}
        />
      </FormItem>
      <FormItem label="上级分类">
        <SelectField
          placeholder="选择上级分类"
          options={PARENTS}
          value={form.parent}
          onValueChange={(parent) => setForm({ ...form, parent })}
          clearable
          disabled={busy}
        />
      </FormItem>
      <FormItem label="说明">
        <TextArea
          placeholder="用一句话说明放什么内容"
          value={form.note}
          onValueChange={(note) => setForm({ ...form, note })}
          max={200}
          readOnly={busy}
        />
      </FormItem>
      {guard}
    </Dialog>
  );
}
