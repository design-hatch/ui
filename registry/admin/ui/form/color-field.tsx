"use client";

import { Popover } from "@base-ui/react/popover";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useId, useRef } from "react";
import { parseColor } from "@/components/ui/parts/color";
import { ColorPanel, type ColorPanelProps, swatchEdge } from "@/components/ui/color-panel";
import { fieldAside, fieldBox } from "@/components/ui/parts/field-box";
import { FieldProxy } from "@/components/ui/parts/field-proxy";
import { floatingBox, floatingLayer } from "@/components/ui/parts/floating";
import { useFieldDisabled, useFieldError } from "@/components/ui/parts/form-item-context";
import { cx } from "@/components/ui/lib";

export type ColorFieldProps = ColorPanelProps & {
  /** 放在表单项里不用传，跟着表单项的错误走 */
  error?: boolean;
  disabled?: boolean;
  name?: string;
  /** 只用来排布，例如 w-44 */
  className?: string;
};

/** 颜色框 ColorField：标签颜色、主题色这类设置用，点开是颜色面板。没有放在表单项里时要写 aria-label */
export function ColorField({
  value,
  error,
  disabled: own,
  name,
  className,
  "aria-label": label = "颜色",
  ...panel
}: ColorFieldProps) {
  const trigger = useRef<HTMLButtonElement>(null);
  const code = useId();
  const disabled = useFieldDisabled(own);
  const invalid = useFieldError(error);
  return (
    <div className={cx("relative min-w-0", className)}>
      <FieldProxy
        value={value}
        name={name}
        disabled={disabled}
        onFocus={() => trigger.current?.focus()}
      >
        {({ "aria-labelledby": title, "aria-describedby": describedBy }) => (
          <Popover.Root>
            <Popover.Trigger
              ref={trigger}
              disabled={disabled}
              // 名称后面跟着念现在的色值
              aria-label={title ? undefined : `${label}，${value}`}
              aria-labelledby={title && `${title} ${code}`}
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
              className={cx(
                "group/trigger flex h-8 w-full items-center gap-2 pr-3 pl-1.5 text-left text-ui-md",
                fieldBox({ error: invalid, disabled, trigger: true }),
              )}
            >
              <span
                style={{ backgroundColor: parseColor(value) ?? undefined }}
                className={cx("size-5 shrink-0", swatchEdge, disabled && "opacity-40")}
              />
              <span id={code} className="min-w-0 flex-1 truncate font-ui-number">
                {value}
              </span>
              <span className={fieldAside(disabled)}>
                <ChevronDown size={16} className="group-data-popup-open/trigger:hidden" />
                <ChevronUp size={16} className="hidden group-data-popup-open/trigger:block" />
              </span>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Positioner
                align="start"
                sideOffset={4}
                collisionPadding={8}
                className={floatingLayer}
              >
                <Popover.Popup
                  aria-label={label}
                  className={cx(
                    floatingBox,
                    "relative max-h-(--available-height) max-w-(--available-width) overflow-y-auto",
                  )}
                >
                  <ColorPanel {...panel} value={value} aria-label={label} />
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </Popover.Root>
        )}
      </FieldProxy>
    </div>
  );
}
