import { Field } from "@base-ui/react/field";
import { Switch } from "@/components/ui/switch";

/** 设置行：左边写开了会怎样，右边是开关。点文字也能切换 */
export const SettingRow = ({
  label,
  description,
  checked,
  onCheckedChange,
  loading,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** 立即生效的，正在等接口 */
  loading?: boolean;
}) => (
  <Field.Root className="flex items-center gap-4">
    <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
      <Field.Label className="text-ui-md font-medium text-ui-text-primary">{label}</Field.Label>
      {description && (
        <Field.Description className="text-ui-sm text-ui-text-secondary">
          {description}
        </Field.Description>
      )}
    </div>
    <Switch checked={checked} onCheckedChange={onCheckedChange} loading={loading} />
  </Field.Root>
);
