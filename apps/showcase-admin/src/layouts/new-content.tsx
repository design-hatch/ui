import { Card } from "@/components/ui/card";
import { CommentsRow, DateFields, NameFields, NoteField, ScopeFields } from "./content-fields";
import { CONTENT_LABELS, CONTENT_RULES, type ContentForm } from "./content-form.ts";
import { FormPage, type FormPageActions } from "./form-page";
import { useForm } from "./use-form";

/** 新建内容：字段不超过 15 个，分成两三张卡片，一列排下来 */
export function NewContent({
  initial,
  checked,
  savedAt,
  ...actions
}: FormPageActions<ContentForm> & {
  initial: ContentForm;
  /** 打开时就检查过一遍，用来看出错的样子 */
  checked?: boolean;
  savedAt?: string;
}) {
  const form = useForm({ initial, rules: CONTENT_RULES, checked });
  return (
    <FormPage
      title="新建内容"
      form={form}
      labels={CONTENT_LABELS}
      savedAt={savedAt}
      narrow
      {...actions}
    >
      <Card title="基本信息">
        <NameFields form={form} />
        <NoteField form={form} />
      </Card>
      <Card title="发布设置">
        <DateFields form={form} />
        <ScopeFields form={form} />
        <CommentsRow form={form} />
      </Card>
    </FormPage>
  );
}
