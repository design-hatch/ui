"use client";

import { Input } from "@base-ui/react/input";
import { Search } from "lucide-react";
import { type ComponentProps, use, useImperativeHandle, useRef, useState } from "react";
import { rememberPlace } from "@/components/ui/focus-return";
import { Kbd } from "@/components/ui/kbd";
import { cx, isComposing } from "@/components/ui/lib";
import { ClearButton, clearInput } from "@/components/ui/parts/clear-button";
import {
  fieldBox,
  fieldIcon,
  fieldInput,
  focusFieldInput,
  type Surface,
} from "@/components/ui/parts/field-box";
import { FoldedSearch } from "@/components/ui/parts/folded-search";
import { usePlatform } from "@/components/ui/platform";
import { ariaShortcut, type Shortcut } from "@/components/ui/shortcut";
import { useShortcut } from "@/components/ui/use-shortcut";

export type SearchFieldProps = Omit<
  ComponentProps<typeof Input>,
  "type" | "size" | "placeholder" | "className" | "style" | "render"
> & {
  /** 写清能搜什么，例如“搜索设置”。没有另写 aria-label 时，读屏也念它 */
  placeholder: string;
  /** 标题栏里用 page，侧边栏和别的白卡片里用 panel */
  on?: Surface;
  /** 按它停进来并全选，没输入时写在右边。一个窗口里只有一个能写 mod+f，编辑器里归查找栏 */
  shortcut?: Shortcut;
  /** 按 Esc 先清空，已经空了才离开。编辑器的查找栏传 false：按一次就轮到外面，由外面把它关掉 */
  clearOnEscape?: boolean;
  /** 只用来排布，例如 w-70。不写时占满一行 */
  className?: string;
};

type InputDetails = Parameters<NonNullable<SearchFieldProps["onValueChange"]>>[1];

/** 搜索框 SearchField：输入后立刻筛选，用 onValueChange，不需要按钮。ref 是里面的 <input> */
export function SearchField({
  placeholder,
  on = "panel",
  shortcut,
  clearOnEscape = true,
  disabled = false,
  readOnly = false,
  value,
  onValueChange,
  onCompositionEnd,
  onFocus,
  onBlur,
  onKeyDown,
  className,
  ref,
  ...rest
}: SearchFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement, []);
  /** 回到停进来之前的地方，例如旁边的列表 */
  const back = useRef<() => boolean>(undefined);
  /** 正在选拼音时框里的字。选完才告诉外面，不然列表会拿 bei 去找，先空一下 */
  const [composing, setComposing] = useState<string | null>(null);
  const details = useRef<InputDetails>(undefined);

  const folded = use(FoldedSearch);
  useShortcut(
    shortcut,
    () => {
      if (folded) return folded.onSearch?.();
      input.current?.focus();
      input.current?.select();
    },
    { disabled: disabled || (!!folded && !folded.onSearch), within: input },
  );
  const leave = () => {
    if (!back.current?.()) input.current?.blur();
  };

  return (
    <div
      onMouseDown={focusFieldInput}
      className={cx("gap-2 pr-2", fieldBox({ size: "md", on, disabled, readOnly }), className)}
    >
      <Search size={16} className={fieldIcon(disabled)} />
      <Input
        aria-label={placeholder}
        aria-keyshortcuts={ariaShortcut(shortcut, usePlatform())}
        autoComplete="off"
        spellCheck={false}
        {...rest}
        {...(value !== undefined && { value: composing ?? value })}
        onValueChange={(text, eventDetails) => {
          details.current = eventDetails;
          const picking = (eventDetails.event as InputEvent).isComposing;
          setComposing(picking ? text : null);
          if (!picking) onValueChange?.(text, eventDetails);
        }}
        onCompositionEnd={(event) => {
          onCompositionEnd?.(event);
          setComposing(null);
          if (details.current) onValueChange?.(event.currentTarget.value, details.current);
        }}
        ref={input}
        // 不用 type="search"：浏览器会自己画一个清除图标，拼音没选完时按 Esc 也会清空
        type="text"
        role="searchbox"
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        onFocus={(event) => {
          onFocus?.(event);
          if (event.relatedTarget instanceof HTMLElement)
            back.current = rememberPlace(event.relatedTarget);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          // 切到别的应用不算离开，回来还在搜
          if (document.hasFocus()) back.current = undefined;
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key !== "Escape" || event.defaultPrevented || isComposing(event)) return;
          if (!clearOnEscape) return;
          if (!event.currentTarget.value || readOnly) return leave();
          // 先清空，再按一次才轮到外面的弹层
          event.preventDefault();
          event.stopPropagation();
          clearInput(event.currentTarget);
        }}
        className={cx("peer", fieldInput(on === "page" ? "tertiary" : "secondary"))}
      />
      {shortcut && (
        <Kbd
          shortcut={shortcut}
          type="plain"
          tone={on === "panel" ? "raised" : "default"}
          className={cx(
            "peer-not-placeholder-shown:hidden in-[fieldset:disabled]:opacity-50",
            disabled && "opacity-50",
          )}
        />
      )}
      {!disabled && !readOnly && <ClearButton className="peer-placeholder-shown:hidden" />}
    </div>
  );
}
