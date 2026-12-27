import type { Option } from "./choice-store";

/** 顶上的一个开关。只用原生的按钮：组件写坏了，也还能切着看 */
export function Choice<T extends string>({
  label,
  options,
  value,
  disabled,
  onValueChange,
}: {
  label: string;
  options: readonly Option<T>[];
  /** 哪个都不是时传空的 */
  value: T | undefined;
  disabled?: boolean;
  onValueChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-ui-md bg-ui-bg-sunken p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          disabled={disabled}
          onClick={() => onValueChange(option.value)}
          className="h-7 rounded-ui-sm px-2.5 text-ui-sm whitespace-nowrap text-ui-text-secondary disabled:text-ui-text-disabled aria-pressed:bg-ui-bg-raised aria-pressed:text-ui-text-primary aria-pressed:disabled:text-ui-text-secondary"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
