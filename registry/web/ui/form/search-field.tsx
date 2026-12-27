"use client";

import { Input } from "@base-ui/react/input";
import { Search } from "lucide-react";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { ClearButton, clearInput } from "@/components/ui/parts/clear-button";
import { fieldBox, fieldIcon, fieldInput, type Surface } from "@/components/ui/field-box";
import { IconSlot } from "@/components/ui/parts/icon-slot";
import { cx, isComposing } from "@/components/ui/lib";

export type SearchFieldProps = Omit<
  ComponentProps<typeof Input>,
  "type" | "size" | "placeholder" | "className" | "style" | "render"
> & {
  /** 写清能搜什么，例如“搜索文章和帮助”。没有另写 aria-label 时，读屏也念它 */
  placeholder: string;
  /** lg 放在顶部导航和列表里；xl 带按钮，放在帮助中心这类以搜索为主的首屏 */
  size?: "lg" | "xl";
  /** 放在哪种底上，白色面板里用 panel */
  on?: Surface;
  /** xl 的按钮上的字 */
  submitLabel?: string;
  /** 只用来排布，例如 max-w-180。宽度默认撑满 */
  className?: string;
};

/**
 * 搜索框 SearchField。要跳到结果页时放进 <form role="search" action="/search">，写上 name，
 * 按回车或点按钮就提交，脚本没加载完也能用。只在当前列表里筛选时，用 onValueChange。按 Esc 清空
 */
export function SearchField({
  placeholder,
  size = "lg",
  on = "page",
  submitLabel = "搜索",
  disabled,
  readOnly,
  onKeyDown,
  className,
  ...rest
}: SearchFieldProps) {
  const large = size === "xl";
  return (
    <div
      className={cx(
        "flex w-full min-w-0 items-center rounded-ui-full",
        large ? "h-14" : "h-12",
        fieldBox({ on, disabled, readOnly }),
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
        className={cx(
          "peer h-full rounded-[inherit]",
          large ? "pr-2 pl-12" : "pr-4 pl-11",
          fieldInput(on),
        )}
      />
      {!disabled && !readOnly && (
        <ClearButton
          className={cx("peer-placeholder-shown:hidden", large ? "mr-2" : "mr-4 -ml-2")}
        />
      )}
      {large && (
        <Button type="submit" size="md" disabled={disabled} className="mr-2">
          {submitLabel}
        </Button>
      )}
    </div>
  );
}
