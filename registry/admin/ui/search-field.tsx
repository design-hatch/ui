"use client";

import { Search } from "lucide-react";
import { type ComponentProps, useEffect, useRef } from "react";
import { ClearButton } from "@/components/ui/clear-button";
import { fieldAside, fieldBox, fieldInput } from "@/components/ui/field-box";
import { Kbd } from "@/components/ui/kbd";
import { cx } from "@/components/ui/lib";
import { Spinner } from "@/components/ui/spinner";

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
  disabled,
  className,
  ...rest
}: SearchFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const searched = useRef(value);
  useEffect(() => () => clearTimeout(timer.current), []);
  useShortcut(shortcut, () => input.current?.select());

  const search = (text: string, wait = 0) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (searched.current === text) return;
      searched.current = text;
      onSearch?.(text);
    }, wait);
  };
  const clear = () => {
    onValueChange("");
    search("");
    input.current?.focus();
  };

  return (
    <div
      onMouseDown={(event) => {
        if (event.target instanceof HTMLInputElement) return;
        event.preventDefault();
        input.current?.focus();
      }}
      className={cx("cursor-text", fieldBox({ size: "md", disabled }), className)}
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
          const text = event.target.value;
          onValueChange(text);
          if ((event.nativeEvent as InputEvent).isComposing) clearTimeout(timer.current);
          else search(text, PAUSE);
        }}
        onCompositionEnd={(event) => search(event.currentTarget.value, PAUSE)}
        onKeyDown={(event) => {
          rest.onKeyDown?.(event);
          // 拼音选字时的回车和 Esc 归输入法
          if (event.defaultPrevented || event.nativeEvent.isComposing) return;
          if (event.key === "Enter") search(value);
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

/** mod+k 这样的快捷键：Mac 按 ⌘，其他按 Ctrl */
function useShortcut(keys: string | undefined, run: () => void) {
  const latest = useRef(run);
  useEffect(() => {
    latest.current = run;
  });
  useEffect(() => {
    if (!keys) return;
    const key = keys.split("+").at(-1);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== key || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      latest.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [keys]);
}
