"use client";

import { Input } from "@base-ui/react/input";
import {
  type ClipboardEvent,
  type ComponentProps,
  type KeyboardEvent,
  useRef,
  useState,
} from "react";
import { fieldBox, type FieldSize, focusFieldInput } from "../parts/field-box.ts";
import { useFieldDisabled, useFieldError } from "../parts/field-context.ts";
import { cx, isComposing, mergeClasses } from "../common/lib.ts";
import { InBox } from "../parts/in-box.ts";
import { Tag } from "../display/tag.tsx";

export type TagInputProps = {
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  /** 写怎么填，例如“输入邮箱，按回车添加” */
  placeholder?: string;
  /** 格式对不对。不对的也会加上，标成红色，留给人改 */
  validate?: (tag: string) => boolean;
  /** 空格、分号、顿号也算分开，填邮箱时用。关键词里可能有这些，默认不算 */
  spaced?: boolean;
  /** 每次加完告诉外面哪几个已经有了、没有重复加，都没有重复时是空的。要写出来时用，读屏自己会念 */
  onRepeat?: (repeated: string[]) => void;
  /** 放在表单项里不用传，跟着表单项的错误走。有格式不对的标签时，外框总是红的 */
  error?: boolean;
  disabled?: boolean;
  /** 只有一行时的高：md 32，lg 40，手机上的表单用 lg */
  size?: Exclude<FieldSize, "sm">;
  /** 没有放在表单项里时要写 */
  "aria-label"?: string;
  /** 每个标签提交一份 */
  name?: string;
  /** 只用来排布，例如 w-75 */
  className?: string;
};

/** 标签高 24，留白跟着外框的高度算，改了变量一行标签也还在正中 */
const SIZES = {
  md: "min-h-ui-control-sm p-[calc((var(--height-ui-control-sm)-24px)/2)]",
  lg: "min-h-ui-control-md p-[calc((var(--height-ui-control-md)-24px)/2)]",
} as const;

/** 中英文逗号、换行，还有从表格里粘贴过来的制表符 */
const SEPARATORS = /[,，\n\r\t]/;
const WITH_SPACES = /[,，;；、\s]/;

/**
 * 标签输入 TagInput：自由填写多个值，例如邮箱和关键词。回车、逗号或离开输入框时生成标签，
 * 粘贴一串能拆成几个，已经有的不重复加。空着时按退格去掉最后一个，按 ← 能走到标签上
 */
export function TagInput({
  value,
  onValueChange,
  placeholder,
  validate,
  spaced = false,
  onRepeat,
  error,
  disabled: own,
  size = "md",
  name,
  className,
  "aria-label": label,
}: TagInputProps) {
  const separators = spaced ? WITH_SPACES : SEPARATORS;
  const box = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  /** 读屏念的，例如“已添加 2 个” */
  const [news, setNews] = useState("");
  const disabled = useFieldDisabled(own);
  const outer = useFieldError(error);
  const wrong = value.map((tag) => validate?.(tag) === false);
  const invalid = outer || wrong.includes(true);

  const add = (raw: string) => {
    setText("");
    const written = raw
      .split(separators)
      .map((tag) => tag.trim())
      .filter(Boolean);
    if (written.length === 0) return;
    const fresh = [...new Set(written)].filter((tag) => !value.includes(tag));
    if (fresh.length) onValueChange([...value, ...fresh]);
    const repeated = written.length - fresh.length;
    onRepeat?.([
      ...new Set(written.filter((tag, at) => value.includes(tag) || written.indexOf(tag) !== at)),
    ]);
    setNews(
      [
        fresh.length && `已添加 ${fresh.join("、")}`,
        repeated && `${repeated} 个已经有了，没有重复添加`,
      ]
        .filter(Boolean)
        .join("，"),
    );
  };
  /** 打到逗号就生成标签，逗号后面的留在框里接着写 */
  const write = (next: string) => {
    if (!separators.test(next)) return setText(next);
    const parts = next.split(separators);
    const rest = parts.pop() ?? "";
    add(parts.join("\n"));
    setText(rest.trimStart());
  };

  const input = () => box.current?.querySelector<HTMLInputElement>("input:not([type=hidden])");
  const crosses = () => [...(box.current?.querySelectorAll("button") ?? [])];
  const remove = (index: number) => {
    onValueChange(value.filter((_, at) => at !== index));
    setNews(`已移除 ${value[index]}`);
  };

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (isComposing(event)) return;
    const { selectionStart, selectionEnd } = event.currentTarget;
    if (event.key === "Enter") {
      // 不提交外面的表单
      event.preventDefault();
      add(text);
    } else if (event.key === "Backspace" && text === "" && !event.repeat && value.length > 0) {
      remove(value.length - 1);
    } else if (event.key === "ArrowLeft" && selectionStart === 0 && selectionEnd === 0) {
      crosses().at(-1)?.focus();
    }
  };
  const onTagKeyDown = (event: KeyboardEvent) => {
    const all = crosses();
    const at = all.findIndex((cross) => cross === event.target);
    if (at < 0) return;
    if (event.key === "ArrowLeft") all[at - 1]?.focus();
    else if (event.key === "ArrowRight") (all[at + 1] ?? input())?.focus();
    else if ((event.key === "Backspace" || event.key === "Delete") && !event.repeat) {
      remove(at);
      // 叉要没了，先挪到旁边：后面有就去后面，不然去前面
      (all[at + 1] ?? all[at - 1] ?? input())?.focus();
    } else return;
    event.preventDefault();
  };
  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text");
    if (!separators.test(pasted)) return;
    event.preventDefault();
    const { selectionStart, selectionEnd } = event.currentTarget;
    add(text.slice(0, selectionStart ?? 0) + pasted + text.slice(selectionEnd ?? text.length));
  };

  return (
    <div
      ref={box}
      onMouseDown={focusFieldInput}
      onKeyDown={onTagKeyDown}
      className={mergeClasses(
        "relative flex min-w-0 cursor-text flex-wrap items-center gap-1 text-ui-md",
        SIZES[size],
        fieldBox({ error: invalid, disabled }),
        className,
      )}
    >
      {value.length > 0 && (
        <InBox value={true}>
          <span role="list" className="contents">
            {value.map((tag, index) => (
              <span key={tag} role="listitem" title={tag} className="flex max-w-full min-w-0">
                <Tag
                  tone={wrong[index] ? "error" : "neutral"}
                  disabled={disabled}
                  removeLabel={`移除${tag}`}
                  onRemove={
                    disabled
                      ? undefined
                      : () => {
                          remove(index);
                          // 用键盘停在这个叉上时，它马上就没了
                          if (box.current?.contains(document.activeElement)) input()?.focus();
                        }
                  }
                >
                  {/* 高对比度下没有红色，画波浪线才看得出是哪个不对 */}
                  <span
                    className={
                      wrong[index]
                        ? "forced-colors:underline forced-colors:decoration-wavy forced-colors:underline-offset-0"
                        : undefined
                    }
                  >
                    {tag}
                  </span>
                  {wrong[index] && <span className="sr-only">（格式不对）</span>}
                </Tag>
              </span>
            ))}
          </span>
        </InBox>
      )}
      <Input
        value={text}
        disabled={disabled}
        name={name}
        placeholder={value.length ? undefined : placeholder}
        aria-label={label}
        aria-invalid={invalid || undefined}
        autoComplete="off"
        onChange={(event) => {
          // 拼音还没选完，里面的逗号不算
          if ((event.nativeEvent as InputEvent).isComposing) setText(event.currentTarget.value);
          else write(event.currentTarget.value);
        }}
        onCompositionEnd={(event) => write(event.currentTarget.value)}
        onKeyDown={onInputKeyDown}
        onPaste={onPaste}
        onBlur={(event) => {
          // 切到别的窗口不算离开
          if (event.currentTarget !== document.activeElement) add(text);
        }}
        className={cx(
          "h-6 flex-1 bg-transparent outline-none placeholder:text-ui-text-tertiary disabled:placeholder:text-ui-text-disabled",
          value.length ? "px-1" : "px-2",
          // 没在写字时不要求宽度，免得标签刚好排满一行时，下面多空出一行
          text || !value.length ? "min-w-20" : "min-w-3",
        )}
        // 提交的是标签，不是没写完的字
        render={({ name: field, ...props }: ComponentProps<"input">) => (
          <>
            <input {...props} />
            {field &&
              !disabled &&
              value.map((tag) => <input key={tag} type="hidden" name={field} value={tag} />)}
          </>
        )}
      />
      <span role="status" className="sr-only">
        {news}
      </span>
    </div>
  );
}
