"use client";

import { Input } from "@base-ui/react/input";
import { isComposing } from "@ui/base-web/composing";
import { rememberPlace } from "@ui/base-web/focus-return";
import { Search } from "lucide-react";
import { type ComponentProps, use, useImperativeHandle, useRef, useState } from "react";
import { Kbd } from "../basic/kbd.tsx";
import { cx, layer, layerHover, mergeClasses, titleBarDim } from "../common/lib.ts";
import { Tooltip } from "../feedback/tooltip.tsx";
import { ClearButton, clearInput } from "../parts/clear-button.tsx";
import { fieldBox, fieldIcon, fieldInput, focusFieldInput } from "../parts/field-box.ts";
import { FoldedSearch } from "../parts/folded-search.ts";
import { TitleBarSearch, useFoldedSearch } from "../parts/title-bar-room.ts";
import { usePlatform } from "../common/platform.tsx";
import { ariaShortcut, type Shortcut } from "../common/shortcut.ts";
import { useShortcut } from "../common/use-shortcut.ts";

export type SearchFieldProps = Omit<
  ComponentProps<typeof Input>,
  "type" | "size" | "placeholder" | "className" | "style" | "render"
> & {
  /** 写清能搜什么，例如“搜索设置”。没有另写 aria-label 时，读屏也念它 */
  placeholder: string;
  /** 按它停进来并全选，没输入时写在右边。一个窗口里只有一个能写 mod+f，编辑器里归查找栏 */
  shortcut?: Shortcut;
  /** 按 Esc 先清空，已经空了才离开。编辑器的查找栏传 false：按一次就轮到外面，由外面把它关掉 */
  clearOnEscape?: boolean;
  /** 只用来排布，例如 w-70。不写时占满一行 */
  className?: string;
  classNames?: {
    /** 框里的输入框 */
    input?: string;
  };
};

type InputDetails = Parameters<NonNullable<SearchFieldProps["onValueChange"]>>[1];

/** Windows 的标题栏放不下时，和 ghost 的图标按钮一个样子。使用者写的宽不算 */
const ICON = cx(
  "relative flex h-ui-control-sm items-center justify-center rounded-ui-md text-ui-text-secondary",
  layer,
  layerHover,
  titleBarDim,
);
const ICON_WIDTH = "max-w-(--height-ui-control-sm) min-w-(--height-ui-control-sm)";

/**
 * 搜索框 SearchField：输入后立刻筛选，用 onValueChange，不需要按钮。ref 是里面的 <input>。
 * 放在 Windows 的 TitleBar 正中间，放不下时收成一个图标，光标进来再展开
 */
export function SearchField({
  placeholder,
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
  classNames,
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

  const box = useRef<HTMLDivElement>(null);
  const inTitleBar = use(TitleBarSearch) !== null;
  const iconic = useFoldedSearch(box, input);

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

  const field = (
    <div
      ref={box}
      // 收成图标时和按钮一样，松开才算
      onMouseDown={iconic ? (event) => event.preventDefault() : focusFieldInput}
      onClick={iconic ? () => input.current?.focus() : undefined}
      className={
        iconic
          ? mergeClasses(ICON, disabled && "text-ui-text-disabled", className, ICON_WIDTH)
          : mergeClasses(
              fieldBox({ size: "md", disabled, readOnly }),
              // 标题栏里窗口窄时先收它，放不下的快捷键裁掉，不伸到旁边的按钮上
              "gap-2 overflow-clip pr-2",
              className,
            )
      }
    >
      <Search size={16} className={iconic ? "shrink-0" : fieldIcon(disabled)} />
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
        // 收成图标时看不见，但是还在：快捷键、Tab 和读屏照样走得到，光标一进来就展开
        className={mergeClasses(
          "peer",
          fieldInput,
          classNames?.input,
          iconic && "absolute inset-0 size-full cursor-default opacity-0",
        )}
      />
      {shortcut && !iconic && (
        <Kbd
          shortcut={shortcut}
          type="plain"
          className={cx(
            "peer-not-placeholder-shown:hidden in-[fieldset:disabled]:opacity-50",
            disabled && "opacity-50",
          )}
        />
      )}
      {!disabled && !readOnly && <ClearButton className="peer-placeholder-shown:hidden" />}
    </div>
  );
  if (!inTitleBar) return field;
  return (
    <Tooltip
      label={rest["aria-label"] ?? placeholder}
      shortcut={shortcut}
      placement="bottom"
      disabled={!iconic}
    >
      {field}
    </Tooltip>
  );
}
