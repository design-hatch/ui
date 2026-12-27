import { Check, Minus } from "lucide-react";
import { cx } from "@/components/ui/lib";

/** 勾选的方框。on 是已选或部分选中。描边用真的 border：选中时看不见，Windows 高对比度下仍然有一圈 */
export const checkBox = (on: boolean, disabled: boolean, invalid = false) =>
  cx(
    "inline-flex size-4 shrink-0 items-center justify-center rounded-ui-sm transition-[background-color,border-color] duration-ui-fast",
    disabled
      ? cx(
          "border bg-ui-bg-disabled text-ui-text-disabled",
          on ? "border-transparent" : "border-ui-border-default",
        )
      : on
        ? "border border-transparent bg-ui-brand-solid text-ui-brand-on-solid"
        : cx(
            "bg-ui-bg-surface",
            invalid ? "border-[1.5px] border-ui-error-text" : "border border-ui-border-strong",
          ),
  );

/** 方框里的勾，部分选中是横线 */
export const CheckGlyph = ({ indeterminate = false }: { indeterminate?: boolean }) =>
  indeterminate ? (
    <Minus size={12} className="block shrink-0" />
  ) : (
    <Check size={14} className="block shrink-0" />
  );

/**
 * 只画出来的勾选记号，和 Checkbox 一个样子，自己不能操作。
 * 用在整行都能点的地方：多选的选项、文件，选没选由那一行告诉读屏
 */
export function CheckMark({
  checked,
  indeterminate = false,
  disabled = false,
}: {
  checked: boolean;
  /** 只选了一部分 */
  indeterminate?: boolean;
  disabled?: boolean;
}) {
  const on = checked || indeterminate;
  return (
    <span aria-hidden className={checkBox(on, disabled)}>
      {on && <CheckGlyph indeterminate={indeterminate} />}
    </span>
  );
}
