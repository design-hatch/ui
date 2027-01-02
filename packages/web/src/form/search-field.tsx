"use client";

import { Input } from "@base-ui/react/input";
import { Search } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { ClearButton, clearInput } from "../parts/clear-button.tsx";
import { fieldBox, fieldIcon, fieldInput } from "../parts/field-box.ts";
import { IconSlot } from "../parts/icon-slot.tsx";
import { cx, isComposing, mergeClasses } from "../common/lib.ts";

export type SearchFieldProps = Omit<
  ComponentProps<typeof Input>,
  "type" | "size" | "placeholder" | "className" | "style" | "render"
> & {
  /** 写清能搜什么，例如“搜索文章和帮助”。没有另写 aria-label 时，读屏也念它 */
  placeholder: string;
  /** 高矮。lg 放在顶部导航和列表里；xl 放在帮助中心这类以搜索为主的首屏 */
  size?: "lg" | "xl";
  /** 框里最后面，离右边 8，例如 <Button type="submit" size="md">搜索</Button>。disabled 时一起禁用 */
  trailing?: ReactNode;
  /** 改最外层，例如 max-w-180、rounded-ui-xl。宽度默认撑满 */
  className?: string;
  classNames?: {
    /** 输入的文字 */
    input?: string;
  };
};

/**
 * 搜索框 SearchField。要跳到结果页时放进 <form role="search" action="/search">，写上 name，
 * 按回车就提交，脚本没加载完也能用；要有按钮，放在 trailing 里。只在当前列表里筛选时，用 onValueChange。按 Esc 清空
 */
export function SearchField({
  placeholder,
  size = "lg",
  trailing,
  disabled,
  readOnly,
  onKeyDown,
  className,
  classNames,
  ...rest
}: SearchFieldProps) {
  const large = size === "xl";
  return (
    <div
      className={mergeClasses(
        "flex w-full min-w-0 items-center rounded-ui-full",
        large ? "h-ui-control-xl" : "h-ui-field",
        fieldBox({ disabled, readOnly }),
        className,
      )}
    >
      <IconSlot
        size={20}
        className={cx(
          "pointer-events-none absolute",
          large ? "left-5" : "left-4",
          fieldIcon(disabled),
        )}
      >
        <Search />
      </IconSlot>
      <Input
        aria-label={placeholder}
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        {...rest}
        // 不用 type="search"：浏览器会自己画一个清除图标，拼音没选完时按 Esc 也会清空
        type="text"
        role="searchbox"
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || readOnly || isComposing(event)) return;
          if (event.key !== "Escape" || !event.currentTarget.value) return;
          // 先清空，再按一次才轮到外面的弹层
          event.preventDefault();
          event.stopPropagation();
          clearInput(event.currentTarget);
        }}
        className={mergeClasses(
          "peer h-full rounded-[inherit]",
          large ? "pl-12" : "pl-11",
          trailing ? "pr-2" : "pr-4",
          fieldInput,
          classNames?.input,
        )}
      />
      {!disabled && !readOnly && (
        <ClearButton
          className={cx("peer-placeholder-shown:hidden", trailing ? "mr-2" : "mr-4 -ml-2")}
        />
      )}
      {trailing && (
        <fieldset
          role="presentation"
          disabled={disabled}
          className="mr-2 flex shrink-0 items-center gap-2"
        >
          {trailing}
        </fieldset>
      )}
    </div>
  );
}
