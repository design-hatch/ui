import { DateField } from "@/components/ui/date-field";
import { MultiSelect } from "@/components/ui/multi-select";
import { Radio, RadioGroup } from "@/components/ui/radio";
import { SelectField } from "@/components/ui/select-field";
import { TextArea } from "@/components/ui/text-area";
import { TextField } from "@/components/ui/text-field";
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
import { Field, type FieldsOf, Pair } from "./use-form";

// 内容的几块字段：新建页、编辑页和抽屉各取需要的来拼

type Props<Key extends keyof ContentForm> = { form: FieldsOf<Pick<ContentForm, Key>> };

/** 名称、分类和负责人 */
export const NameFields = ({ form }: Props<"name" | "category" | "owner">) => (
  <>
    <Field
      form={form}
      name="name"
      label={LABELS.name}
      required
      description={`最多 ${NAME_MAX} 个字`}
    >
      <TextField
        placeholder="例如：季度经营报表"
        value={form.values.name}
        onValueChange={(name) => form.set({ name })}
      />
    </Field>
    <Pair>
      <Field form={form} name="category" label={LABELS.category} required>
        <SelectField
          placeholder="选择分类"
          options={CATEGORIES}
          value={form.values.category}
          onValueChange={(category) => form.set({ category })}
        />
      </Field>
      <Field form={form} name="owner" label={LABELS.owner} required>
        <SelectField
          placeholder="选择负责人"
          options={OWNERS}
          value={form.values.owner}
          onValueChange={(owner) => form.set({ owner })}
        />
      </Field>
    </Pair>
  </>
);

export const NoteField = ({ form }: Props<"note">) => (
  <Field form={form} name="note" label={LABELS.note}>
    <TextArea
      placeholder="用一两句话说明里面有什么"
      value={form.values.note}
      onValueChange={(note) => form.set({ note })}
      max={NOTE_MAX}
    />
  </Field>
);

export const DateFields = ({ form }: Props<"start" | "end">) => (
  <Pair>
    {(["start", "end"] as const).map((key) => (
      <Field key={key} form={form} name={key} label={LABELS[key]} required>
        <DateField
          value={form.values[key]}
          onValueChange={(value) => form.set({ [key]: value })}
          onInvalid={form.unreadable(key)}
        />
      </Field>
    ))}
  </Pair>
);

export const ScopeFields = ({ form }: Props<"scope" | "members">) => (
  <>
    <Field form={form} name="scope" label={LABELS.scope} required>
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
    </Field>
    {form.values.scope === "members" && (
      <Field form={form} name="members" label={LABELS.members} required>
        <MultiSelect
          placeholder="选择成员"
          options={OWNERS}
          value={form.values.members}
          onValueChange={(members) => form.set({ members })}
        />
      </Field>
    )}
  </>
);

export const CommentsRow = ({
  form,
  short,
}: Props<"comments"> & {
  /** 抽屉里不写说明 */
  short?: boolean;
}) => (
  <SettingRow
    label={LABELS.comments}
    description={short ? undefined : "打开后，能看到这条内容的人都可以评论。"}
    checked={form.values.comments}
    onCheckedChange={(comments) => form.set({ comments })}
  />
);
