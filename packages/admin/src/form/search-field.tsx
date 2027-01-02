"use client";

import { Search } from "lucide-react";
import {
  type ComponentProps,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from "react";
import { ClearButton } from "../parts/clear-button.tsx";
import { fieldAside, fieldBox, fieldInput } from "../parts/field-box.ts";
import { Kbd } from "../basic/kbd.tsx";
import { useDisabled } from "../parts/disabled.ts";
import { useAriaKeys } from "../parts/shortcut-keys.ts";
import { isComposing, mergeClasses } from "../common/lib.ts";
import { Spinner } from "../feedback/spinner.tsx";
import { useShortcut } from "../parts/use-shortcut.ts";

/** 停下来多久才搜，单位毫秒 */
const PAUSE = 300;

export type SearchFieldProps = Omit<
  ComponentProps<"input">,
  "type" | "size" | "value" | "className" | "style"
> & {
  /** 写清能搜什么，例如“搜索名称或编号”；读屏也念它 */
  placeholder: string;
  value: string;
  onValueChange: (value: string) => void;
  /** 该搜了：输入停顿后、按回车、清空时触发。拼音还没选完字时不会触发 */
  onSearch?: (value: string) => void;
  loading?: boolean;
  /** 按这个快捷键把焦点移进来，例如 mod+k，并写在右侧。只用在全局搜索 */
  shortcut?: string;
  className?: string;
};

/** 搜索框 SearchField：放在列表工具栏最左侧，输入停顿后自动搜索，不需要按钮 */
export function SearchField({
  placeholder,
  value,
  onValueChange,
  onSearch,
  loading = false,
  shortcut,
  disabled: own,
  className,
  ref,
  ...rest
}: SearchFieldProps) {
  const disabled = useDisabled(own);
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** 上次搜的字，一样就不再搜 */
  const searched = useRef(value);
  /** 刚在框里打了字。外面可能把它改写了再传回来，例如转成大写，所以不能靠比较文字来认 */
  const typing = useRef(false);
  useLayoutEffect(() => {
    if (typing.current) {
      typing.current = false;
      return;
    }
    // 外面换掉的，例如“清空筛选”，当作已经按它搜过；还没到点的那次也不搜了
    clearTimeout(timer.current);
    searched.current = value;
  }, [value]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useShortcut(shortcut, () => input.current?.select());

  const search = (wait = 0) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      // 打的字外面没有收下时，value 不会变
      typing.current = false;
      const text = input.current?.value ?? "";
      if (searched.current === text) return;
      searched.current = text;
      onSearch?.(text);
    }, wait);
  };
  const change = (text: string) => {
    typing.current = true;
    onValueChange(text);
  };
  const clear = () => {
    change("");
    search();
    input.current?.focus();
  };

  return (
    <div
      onMouseDown={(event) => {
        if (event.target instanceof HTMLInputElement) return;
        event.preventDefault();
        input.current?.focus();
      }}
      className={mergeClasses("cursor-text", fieldBox({ size: "md", disabled }), className)}
    >
      {loading ? (
        <Spinner size={16} tone="neutral" />
      ) : (
        <Search size={16} className={fieldAside(disabled)} />
      )}
      <input
        {...rest}
        ref={input}
        type="text"
        role="searchbox"
        aria-label={rest["aria-label"] ?? placeholder}
        aria-busy={loading || undefined}
        placeholder={placeholder}
        value={value}
        disabled={disabled}
        onChange={(event) => {
          change(event.target.value);
          if ((event.nativeEvent as InputEvent).isComposing) clearTimeout(timer.current);
          else search(PAUSE);
        }}
        onCompositionEnd={(event) => {
          rest.onCompositionEnd?.(event);
          search(PAUSE);
        }}
        onKeyDown={(event) => {
          rest.onKeyDown?.(event);
          // 拼音选字时的回车和 Esc 归输入法
          if (event.defaultPrevented || isComposing(event)) return;
          if (event.key === "Enter") search();
          if (event.key === "Escape" && value) {
            // 先清空，再按一次才轮到外面的弹层
            event.stopPropagation();
            clear();
          }
        }}
        className={fieldInput}
      />
      {value && !disabled ? (
        <ClearButton onClear={clear} />
      ) : (
        shortcut && <Kbd keys={shortcut} className="-mr-1" />
      )}
    </div>
  );
}

export type SearchButtonProps = Omit<
  ComponentProps<"button">,
  "type" | "className" | "style" | "children"
> & {
  /** 写清能搜什么，例如“搜索或跳转” */
  placeholder: string;
  /** 写在右侧的快捷键，例如 mod+k。只负责写出来，按键由命令面板接 */
  shortcut?: string;
  className?: string;
};

/** 样子和搜索框一样的按钮，放在顶部栏：点了打开命令面板 CommandPalette，在面板里输入 */
export function SearchButton({ placeholder, shortcut, className, ...rest }: SearchButtonProps) {
  const keys = useAriaKeys(shortcut);
  return (
    <button
      aria-haspopup="dialog"
      aria-keyshortcuts={keys}
      {...rest}
      type="button"
      className={mergeClasses("text-left", fieldBox({ size: "md", trigger: true }), className)}
    >
      <Search size={16} className={fieldAside()} />
      <span className="min-w-0 flex-1 truncate text-ui-text-tertiary">{placeholder}</span>
      {/* 读屏从 aria-keyshortcuts 里念，不混进名称 */}
      {shortcut && (
        <span aria-hidden className="flex">
          <Kbd keys={shortcut} />
        </span>
      )}
    </button>
  );
}
