import { useRef } from "react";
import { Anchor } from "@ui/admin/anchor";
import { Card } from "@ui/admin/card";
import { NumberField } from "@ui/admin/number-field";
import { SelectField } from "@ui/admin/select-field";
import { TagInput } from "@ui/admin/tag-input";
import { CommentsRow, DateFields, NameFields, NoteField, ScopeFields } from "./content-fields";
import {
  CONTENT_LABELS as LABELS,
  type ContentDetail,
  CURRENCIES,
  DETAIL_RULES,
  TAGS_MAX,
  WAREHOUSES,
} from "./content-form.ts";
import { FormPage, type FormPageActions } from "./form-page";
import { SettingRow } from "./setting-row";
import { FormField, Pair, useForm } from "./use-form";
import { useControlSize } from "./use-screen";

const GROUPS = [
  { id: "basic", label: "基本信息" },
  { id: "price", label: "价格设置" },
  { id: "stock", label: "库存" },
  { id: "publish", label: "发布设置" },
  { id: "more", label: "高级" },
] as const;
const [BASIC, PRICE, STOCK, PUBLISH, MORE] = GROUPS;

/** 编辑内容：字段多，分成几组，右侧的锚点跟着滚动，窄于 1280 时收起 */
export function EditContent({
  initial,
  savedAt,
  ...actions
}: FormPageActions<ContentDetail> & { initial: ContentDetail; savedAt?: string }) {
  const body = useRef<HTMLDivElement>(null);
  const form = useForm({ initial, rules: DETAIL_RULES });
  const { values, set } = form;
  const size = useControlSize();
  return (
    <FormPage
      title="编辑内容"
      form={form}
      labels={LABELS}
      savedAt={savedAt}
      bodyRef={body}
      {...actions}
    >
      <div className="flex items-start gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-4 max-md:gap-3">
          <Card id={BASIC.id} title={BASIC.label}>
            <NameFields form={form} />
            <NoteField form={form} />
          </Card>
          <Card id={PRICE.id} title={PRICE.label}>
            <Pair>
              <FormField form={form} name="price" label={LABELS.price} required>
                <NumberField
                  size={size}
                  variant="plain"
                  leading="¥"
                  trailing="元"
                  min={0}
                  decimals={2}
                  value={values.price}
                  onValueChange={(price) => set({ price })}
                />
              </FormField>
              <FormField form={form} name="cost" label={LABELS.cost}>
                <NumberField
                  size={size}
                  variant="plain"
                  leading="¥"
                  trailing="元"
                  min={0}
                  decimals={2}
                  value={values.cost}
                  onValueChange={(cost) => set({ cost })}
                />
              </FormField>
            </Pair>
            <Pair>
              <FormField form={form} name="minOrder" label={LABELS.minOrder} required>
                <NumberField
                  size={size}
                  min={1}
                  value={values.minOrder}
                  onValueChange={(minOrder) => set({ minOrder })}
                />
              </FormField>
              <FormField form={form} name="currency" label={LABELS.currency} required>
                <SelectField
                  size={size}
                  options={CURRENCIES}
                  value={values.currency}
                  onValueChange={(currency) => set({ currency })}
                />
              </FormField>
            </Pair>
          </Card>
          <Card id={STOCK.id} title={STOCK.label}>
            <SettingRow
              label={LABELS.alert}
              description="发送给负责人和部门主管。"
              checked={values.alert}
              onCheckedChange={(alert) => set({ alert })}
            />
            <Pair>
              <FormField
                form={form}
                name="minStock"
                label={LABELS.minStock}
                required={values.alert}
                description="单位：件"
              >
                <NumberField
                  size={size}
                  min={0}
                  value={values.minStock}
                  onValueChange={(minStock) => set({ minStock })}
                />
              </FormField>
              <FormField form={form} name="warehouse" label={LABELS.warehouse} required>
                <SelectField
                  size={size}
                  options={WAREHOUSES}
                  value={values.warehouse}
                  onValueChange={(warehouse) => set({ warehouse })}
                />
              </FormField>
            </Pair>
          </Card>
          <Card id={PUBLISH.id} title={PUBLISH.label}>
            <DateFields form={form} />
            <ScopeFields form={form} />
            <CommentsRow form={form} />
          </Card>
          <Card id={MORE.id} title={MORE.label}>
            <FormField
              form={form}
              name="tags"
              label={LABELS.tags}
              description={`用来搜索和归类，最多 ${TAGS_MAX} 个`}
            >
              <TagInput
                size={size}
                placeholder="输入标签，按回车添加"
                value={values.tags}
                onValueChange={(tags) => set({ tags })}
              />
            </FormField>
            <FormField
              form={form}
              name="order"
              label={LABELS.order}
              description="同一个分类里，数字小的排在前面"
            >
              <NumberField
                size={size}
                min={1}
                value={values.order}
                onValueChange={(order) => set({ order })}
                className="w-40"
              />
            </FormField>
            <SettingRow
              label={LABELS.exportable}
              description="关闭后，只有负责人能导出。"
              checked={values.exportable}
              onCheckedChange={(exportable) => set({ exportable })}
            />
          </Card>
        </div>
        {/* 停在页头下面。68 是页头连上下留白的高 */}
        <Anchor
          items={GROUPS}
          container={body}
          offset={68}
          className="sticky top-[calc(var(--height-ui-bar)+--spacing(5))] max-xl:hidden"
        />
      </div>
    </FormPage>
  );
}
