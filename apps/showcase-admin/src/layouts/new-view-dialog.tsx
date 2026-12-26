import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { FormItem } from "@/components/ui/form-item";
import { TextField } from "@/components/ui/text-field";
import { attempt, type Request } from "./attempt";
import { useLeaveGuard } from "./use-leave-guard";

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
  const { leave, guard } = useLeaveGuard(name.trim() !== "", close);
  const submit = async () => {
    if (busy) return;
    const label = name.trim();
    const wrong = !label
      ? "请输入视图名称"
      : label.length > MAX
        ? `最多 ${MAX} 个字，去掉几个`
        : taken.includes(label) && `已经有“${label}”了，换一个名称`;
    if (wrong) {
      setError(wrong);
      return input.current?.focus();
    }
    setBusy(true);
    const reason = await attempt(() => onCreate(label));
    setBusy(false);
    if (reason) return setError(reason);
    close();
  };
  return (
    <Dialog
      open={open}
      onOpenChange={leave}
      title="新建视图"
      busy={busy}
      onSubmit={submit}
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
