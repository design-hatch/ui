import { Checkbox } from "@ui/admin/checkbox";
import { DateField } from "@ui/admin/date-field";
import { SelectField } from "@ui/admin/select-field";
import { TextField } from "@ui/admin/text-field";
import type { Request } from "./attempt";
import { atMost, need, type Rules } from "./form-check.ts";
import { FormDialog, useOpened } from "./form-dialog";
import { KIND_TONES, type Stage, type Task, type TaskBrief, type TaskKind } from "./task";
import { FormField, Pair, useForm } from "./use-form";

/** 正在做什么：在哪一列新建，还是改哪一条 */
export type TaskTarget = { task?: Task; stage: string; due?: string };

type Form = Omit<TaskBrief, "kind" | "owner" | "due"> & {
  kind: TaskKind | null;
  owner: string | null;
  due: string | null;
};
const RULES: Rules<Form> = {
  name: (name) => need("请写任务名称")(name) ?? atMost(name.trim(), 40, "任务名称"),
  kind: need("请选择类别"),
  owner: need("请选择负责人"),
  due: need("请选择截止日期"),
};
const KINDS = (Object.keys(KIND_TONES) as TaskKind[]).map((label) => ({ value: label, label }));

const formOf = ({ task, stage, due }: TaskTarget): Form => ({
  name: task?.name ?? "",
  stage: task?.stage ?? stage,
  kind: task?.kind ?? null,
  owner: task?.owner ?? null,
  due: task?.due ?? due ?? null,
  urgent: task?.urgent ?? false,
});

/** 新建和编辑任务，三种看法都用它 */
export function TaskDialog({
  target,
  stages,
  owners,
  onClose,
  onSave,
  focusAfterClose,
}: {
  /** 没有时是关着的 */
  target: TaskTarget | undefined;
  stages: readonly Stage[];
  owners: readonly string[];
  onClose: () => void;
  /** 没成功时返回原因，写在对话框里 */
  onSave: Request<[target: TaskTarget, brief: TaskBrief]>;
  focusAfterClose: (target: TaskTarget) => HTMLElement | null | undefined;
}) {
  const form = useForm<Form>({ initial: formOf({ stage: "" }), rules: RULES });
  const shown = useOpened(target, (next) => form.reset(formOf(next)));
  const { values, set } = form;
  return (
    <FormDialog
      open={target !== undefined}
      title={shown?.task ? "编辑任务" : "新建任务"}
      submitLabel={shown?.task ? "保存" : "新建"}
      dirty={shown !== undefined && JSON.stringify(values) !== JSON.stringify(formOf(shown))}
      check={() => form.check()}
      onSubmit={async () => {
        const { kind, owner, due } = values;
        // 检查过了，这几项都有值
        if (!shown || !kind || !owner || !due) return undefined;
        return (
          (await onSave(shown, { ...values, name: values.name.trim(), kind, owner, due })) ||
          undefined
        );
      }}
      onClose={onClose}
      focusAfterClose={() => shown && focusAfterClose(shown)}
    >
      <FormField form={form} name="name" label="任务名称" required>
        <TextField
          placeholder="写一件事，例如：确认活动场地"
          value={values.name}
          onValueChange={(name) => set({ name })}
        />
      </FormField>
      <Pair>
        <FormField form={form} name="stage" label="阶段" required>
          <SelectField
            options={stages.map(({ id, title }) => ({ value: id, label: title }))}
            value={values.stage}
            onValueChange={(stage) => set({ stage })}
          />
        </FormField>
        <FormField form={form} name="kind" label="类别" required>
          <SelectField
            options={KINDS}
            value={values.kind}
            onValueChange={(kind) => set({ kind })}
          />
        </FormField>
      </Pair>
      <Pair>
        <FormField form={form} name="owner" label="负责人" required>
          <SelectField
            options={owners.map((name) => ({ value: name, label: name }))}
            value={values.owner}
            onValueChange={(owner) => set({ owner })}
          />
        </FormField>
        <FormField form={form} name="due" label="截止日期" required>
          <DateField
            value={values.due}
            onValueChange={(due) => set({ due })}
            onInvalid={form.unreadable("due")}
          />
        </FormField>
      </Pair>
      <Checkbox checked={values.urgent} onCheckedChange={(urgent) => set({ urgent })}>
        优先处理
      </Checkbox>
    </FormDialog>
  );
}
