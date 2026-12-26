import { ListGroup, ListItem } from "@/components/ui/list";
import type { IconComponent } from "@/components/ui/lib";
import { SettingsFrame } from "./settings-frame";

/** 设计稿“设置_选一项”：点哪一项就立即生效，不用保存。外观、语言都用它 */
export function SettingsChoicePage<Value extends string>({
  title,
  group,
  note,
  options,
  value,
  onChange,
  onBack,
}: {
  title: string;
  /** 这一组选的是什么，例如“深浅色” */
  group?: string;
  /** 光看选项名不明白时，在下面补一句 */
  note?: string;
  options: readonly { value: Value; label: string; icon?: IconComponent }[];
  value: Value;
  onChange: (value: Value) => void;
  onBack: () => void;
}) {
  return (
    <SettingsFrame title={title} onBack={onBack}>
      <ListGroup title={group} footer={note} divider={options[0]?.icon ? "inset-icon" : "inset"}>
        {options.map((option) => (
          <ListItem
            key={option.value}
            icon={option.icon}
            title={option.label}
            selected={option.value === value}
            trailing={option.value === value ? undefined : null}
            onPress={() => onChange(option.value)}
          />
        ))}
      </ListGroup>
    </SettingsFrame>
  );
}
