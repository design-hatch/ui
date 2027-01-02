import { TextField } from "@ui/admin/text-field";
import type { Request } from "./attempt";
import { atMost, need, type Rules } from "./form-check.ts";
import { FormDialog, useOpened } from "./form-dialog";
import type { Stage } from "./task";
import { FormField, useForm } from "./use-form";

type Form = { title: string; taken: readonly string[] };
const RULES: Rules<Form> = {
  title: (title, { taken }) =>
    need("请写列的名称")(title) ??
    atMost(title.trim(), 8, "名称") ??
    (taken.includes(title.trim()) ? `已经有“${title.trim()}”了，换一个名称` : undefined),
};

/** 给看板的一列改名 */
export function RenameStageDialog({
  stage,
  stages,
  onClose,
  onRename,
}: {
  /** 没有时是关着的 */
  stage: Stage | undefined;
  stages: readonly Stage[];
  onClose: () => void;
  onRename: Request<[stage: Stage, title: string]>;
}) {
  const form = useForm<Form>({ initial: { title: "", taken: [] }, rules: RULES });
  const shown = useOpened(stage, ({ id, title }) =>
    form.reset({ title, taken: stages.filter((one) => one.id !== id).map((one) => one.title) }),
  );
  return (
    <FormDialog
      open={stage !== undefined}
      title="重命名"
      submitLabel="保存"
      dirty={shown !== undefined && form.values.title.trim() !== shown.title}
      check={() => form.check()}
      onSubmit={async () =>
        (shown && (await onRename(shown, form.values.title.trim()))) || undefined
      }
      onClose={onClose}
    >
      <FormField form={form} name="title" label="列的名称" required>
        <TextField value={form.values.title} onValueChange={(title) => form.set({ title })} />
      </FormField>
    </FormDialog>
  );
}
