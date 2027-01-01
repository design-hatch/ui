import { useId } from "react";
import { Checkbox } from "@ui/desktop/checkbox";
import { FileLabel } from "@ui/desktop/file-label";
import type { IconComponent } from "@ui/desktop/lib";

export type PickListItem = {
  key: string;
  icon?: IconComponent;
  /** 太长时截掉中间，留着后缀 */
  name: string;
  /** 写在右边，例如“刚刚改过” */
  detail?: string;
};

export type PickListProps = {
  items: readonly PickListItem[];
  /** 勾上的几个，写它们的 key */
  picked: ReadonlySet<string>;
  onPickedChange: (picked: ReadonlySet<string>) => void;
  /** 看不见，只给读屏念，例如“要保存哪几份” */
  label: string;
};

/** 对话框里的清单：这次会影响哪几个，一个一个勾，整行都点得到 */
export function PickList({ items, picked, onPickedChange, label }: PickListProps) {
  const id = useId();
  const toggle = (key: string, on: boolean) => {
    const next = new Set(picked);
    if (on) next.add(key);
    else next.delete(key);
    onPickedChange(next);
  };
  return (
    <ul aria-label={label} className="rounded-ui-md bg-ui-bg-sunken p-1 forced-colors:border">
      {items.map(({ key, icon: Icon, name, detail }, index) => {
        const own = `${id}-${index}`;
        return (
          <li key={key}>
            <label className="flex min-h-8 cursor-default items-center gap-2 px-2 select-none">
              <Checkbox
                aria-labelledby={`${own}-name`}
                aria-describedby={detail ? `${own}-detail` : undefined}
                checked={picked.has(key)}
                onCheckedChange={(on) => toggle(key, on)}
              />
              {Icon && <Icon size={16} className="shrink-0 text-ui-text-secondary" />}
              <span
                id={`${own}-name`}
                className="flex min-w-0 flex-1 text-ui-sm text-ui-text-primary"
              >
                <FileLabel name={name} />
              </span>
              {detail && (
                <span
                  id={`${own}-detail`}
                  // 截断时停上去看全文
                  onPointerEnter={({ currentTarget: box }) => {
                    box.title = box.scrollWidth > box.clientWidth ? detail : "";
                  }}
                  className="max-w-1/2 shrink-0 truncate text-ui-xs text-ui-text-secondary"
                >
                  {detail}
                </span>
              )}
            </label>
          </li>
        );
      })}
    </ul>
  );
}
