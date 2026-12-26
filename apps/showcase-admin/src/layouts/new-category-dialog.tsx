import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { FormItem } from "@/components/ui/form-item";
import { SelectField } from "@/components/ui/select-field";
import { TextArea } from "@/components/ui/text-area";
import { TextField } from "@/components/ui/text-field";
import { toast } from "@/components/ui/toast";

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
  const [leaving, setLeaving] = useState(false);
  const filled = Boolean(form.name.trim() || form.parent || form.note.trim());
  const error = checked && !form.name.trim() ? "请输入分类名称" : undefined;

  const close = () => {
    onOpenChange(false);
    setForm(EMPTY);
    setChecked(false);
  };
  const leave = () => (filled ? setLeaving(true) : close());
  const submit = async () => {
    setChecked(true);
    if (!form.name.trim()) return;
    setBusy(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setBusy(false);
    close();
    toast.success(`已新建“${form.name.trim()}”`);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={leave}
      title="新建分类"
      busy={busy}
      onSubmit={submit}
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
      <FormItem label="分类名称" required error={error}>
        <TextField
          placeholder="例如：经营分析"
          value={form.name}
          onValueChange={(name) => setForm({ ...form, name })}
          onClear={() => setForm({ ...form, name: "" })}
        />
      </FormItem>
      <FormItem label="上级分类">
        <SelectField
          placeholder="选择上级分类"
          options={PARENTS}
          value={form.parent}
          onValueChange={(parent) => setForm({ ...form, parent })}
          clearable
        />
      </FormItem>
      <FormItem label="说明">
        <TextArea
          placeholder="用一句话说明放什么内容"
          value={form.note}
          onValueChange={(note) => setForm({ ...form, note })}
          max={200}
        />
      </FormItem>
      {/* 写在弹窗里面，才会叠在它上面 */}
      <ConfirmDialog
        open={leaving}
        onOpenChange={setLeaving}
        title="放弃填写的内容？"
        description="还没有新建，关闭后填好的内容会丢失。"
        cancelLabel="继续填写"
        confirmLabel="放弃"
        onConfirm={close}
      />
    </Dialog>
  );
}
