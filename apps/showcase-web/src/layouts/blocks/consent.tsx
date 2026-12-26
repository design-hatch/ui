"use client";

import { type ReactNode, useId } from "react";
import { Checkbox, type CheckboxProps } from "@/components/ui/checkbox";
import { StatusIcon } from "@/components/ui/status-icon";

/** 同意条款：不预先勾选。没勾就提交时，把原因写在下面 */
export function Consent({
  error,
  children,
  ...rest
}: Omit<CheckboxProps, "error" | "className"> & { error?: string; children: ReactNode }) {
  const id = useId();
  return (
    <div className="flex flex-col">
      <Checkbox
        {...rest}
        error={Boolean(error)}
        aria-required
        aria-describedby={error ? id : undefined}
      >
        {children}
      </Checkbox>
      <div aria-live="polite" className="text-ui-sm text-ui-error-text">
        {error && (
          <p id={id} className="flex items-start gap-1 pt-1">
            <StatusIcon tone="error" size={16} className="mt-0.5" />
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
