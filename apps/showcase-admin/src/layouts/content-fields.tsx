import { DateField } from "@ui/admin/date-field";
import { MultiSelect } from "@ui/admin/multi-select";
import { Radio, RadioGroup } from "@ui/admin/radio";
import { SelectField } from "@ui/admin/select-field";
import { TextArea } from "@ui/admin/text-area";
import { TextField } from "@ui/admin/text-field";
import {
  CATEGORIES,
  CONTENT_LABELS as LABELS,
  type ContentForm,
  NAME_MAX,
  NOTE_MAX,
  OWNERS,
  SCOPES,
} from "./content-form.ts";
import { SettingRow } from "./setting-row";
import { FormField, type FieldsOf, Pair } from "./use-form";
import { useControlSize, useScreen } from "./use-screen";

// 内容的字段，分成一块一块，用的地方各取需要的来拼

type Props<Key extends keyof ContentForm> = { form: FieldsOf<Pick<ContentForm, Key>> };

/** 名称、分类和负责人 */
export function NameFields({ form }: Props<"name" | "category" | "owner">) {
  const size = useControlSize();
  return (
    <>
      <FormField
        form={form}
        name="name"
        label={LABELS.name}
        required
        description={`最多 ${NAME_MAX} 个字`}
      >
        <TextField
          size={size}
          placeholder="例如：季度经营报表"
          value={form.values.name}
          onValueChange={(name) => form.set({ name })}
        />
      </FormField>
      <Pair>
        <FormField form={form} name="category" label={LABELS.category} required>
          <SelectField
            size={size}
            placeholder="选择分类"
            options={CATEGORIES}
            value={form.values.category}
            onValueChange={(category) => form.set({ category })}
          />
        </FormField>
        <FormField form={form} name="owner" label={LABELS.owner} required>
          <SelectField
            size={size}
            placeholder="选择负责人"
            options={OWNERS}
            value={form.values.owner}
            onValueChange={(owner) => form.set({ owner })}
          />
        </FormField>
      </Pair>
    </>
  );
}

export const NoteField = ({ form }: Props<"note">) => (
  <FormField form={form} name="note" label={LABELS.note}>
    <TextArea
      placeholder="用一两句话说明里面有什么"
      value={form.values.note}
      onValueChange={(note) => form.set({ note })}
      max={NOTE_MAX}
    />
  </FormField>
);

export function DateFields({ form }: Props<"start" | "end">) {
  const size = useControlSize();
  return (
    <Pair>
      {(["start", "end"] as const).map((key) => (
        <FormField key={key} form={form} name={key} label={LABELS[key]} required>
          <DateField
            size={size}
            value={form.values[key]}
            onValueChange={(value) => form.set({ [key]: value })}
            onInvalid={form.unreadable(key)}
          />
        </FormField>
      ))}
    </Pair>
  );
}

export function ScopeFields({ form }: Props<"scope" | "members">) {
  const size = useControlSize();
  return (
    <>
      <FormField form={form} name="scope" label={LABELS.scope} required>
        <RadioGroup
          layout="horizontal"
          value={form.values.scope}
          onValueChange={(scope) => form.set({ scope })}
        >
          {SCOPES.map(({ value, label }) => (
            <Radio key={value} value={value}>
              {label}
            </Radio>
          ))}
        </RadioGroup>
      </FormField>
      {form.values.scope === "members" && (
        <FormField form={form} name="members" label={LABELS.members} required>
          <MultiSelect
            size={size}
            placeholder="选择成员"
            options={OWNERS}
            value={form.values.members}
            onValueChange={(members) => form.set({ members })}
          />
        </FormField>
      )}
    </>
  );
}

export function CommentsRow({
  form,
  short,
}: Props<"comments"> & {
  /** 抽屉里不写说明，手机上也不写 */
  short?: boolean;
}) {
  const phone = useScreen() === "phone";
  return (
    <SettingRow
      label={LABELS.comments}
      description={short || phone ? undefined : "打开后，能看到这条内容的人都可以评论。"}
      checked={form.values.comments}
      onCheckedChange={(comments) => form.set({ comments })}
    />
  );
}
