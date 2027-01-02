"use client";

import { Field } from "@base-ui/react/field";
import { CloudUpload } from "lucide-react";
import { createContext, type ReactNode, useContext, useId } from "react";
import { cx, type IconComponent, mergeClasses } from "../common/lib.ts";
import { describeRules } from "../parts/file-rules.ts";
import { useDisabled } from "../parts/disabled.ts";
import { InField, useFieldError } from "../parts/field-context.ts";
import { type PickFiles, useFilePicker } from "../parts/use-file-picker.tsx";

export { describeRules, formatSent, formatSize } from "../parts/file-rules.ts";
export type { PickFiles } from "../parts/use-file-picker.tsx";

/** 外面的 DropZone 给里面的输入框用的 */
const Picker = createContext<
  | {
      input: ReturnType<typeof useFilePicker>["input"];
      invalid: boolean;
      /** 错误文字的 id。放在表单项里时由表单项关联，不用传 */
      describedBy?: string;
    }
  | undefined
>(undefined);

/** 自己排内容时用得到的 */
export type DropZoneState = {
  /** 文件正拖在上方 */
  dragging: boolean;
  /** 上一次有文件没收下的原因，再选一次就换掉；没有就是外面传的 error */
  problem?: string;
  /** 去掉没收下的原因，例如删掉了一个，又放得下了 */
  clearProblem: () => void;
  /** 外面说它出错了：传了 error，或者表单项出错 */
  invalid: boolean;
  disabled: boolean;
};

export type DropZoneProps = PickFiles & {
  /** box 是虚线框，整块都能点开选；plain 没有样子，只接拖进来和粘贴的，能点开的地方自己放 DropZoneInput */
  variant?: "box" | "plain";
  /** 上面的圆底图标，默认是上传 */
  icon?: IconComponent;
  /** 平时的一句话，默认“把文件拖到这里，或 点击选择” */
  title?: ReactNode;
  /** 文件拖在上方时换成的一句话 */
  draggingTitle?: ReactNode;
  /** 说明，默认按格式和大小写成“支持 xlsx、csv，不超过 20 MB” */
  description?: ReactNode;
  /** 出错的原因，替换说明，写怎么改。格式、大小不对时组件自己会写，这里传另外查出来的，例如“表头和模板不一致”。原因写在别处的传 true */
  error?: string | boolean;
  /** 读屏念的名称。放在表单项里时念表单项的标签 */
  label?: string;
  disabled?: boolean;
  /** 换掉里面的图标和文字。要跟着状态变的传函数 */
  children?: ReactNode | ((state: DropZoneState) => ReactNode);
  className?: string;
};

/**
 * 拖放区 DropZone：可以拖进来、粘贴，也可以点开选。默认是一个虚线框，文件是页面主要内容时用，例如导入。
 * 它只管选，选好的由页面列出来、开始上传
 */
export function DropZone({
  variant = "box",
  icon: Icon = CloudUpload,
  title,
  draggingTitle = "松开后开始上传",
  description,
  error,
  label = "选择文件",
  disabled: own,
  children,
  className,
  ...files
}: DropZoneProps) {
  const disabled = useDisabled(own);
  const picker = useFilePicker({ ...files, disabled });
  const problem = picker.problem ?? (typeof error === "string" ? error : undefined);
  const invalid = useFieldError(error ? true : undefined);
  const id = useId();
  const inField = useContext(InField);
  const { over } = picker;
  const box = variant === "box";
  const wrong = invalid || problem !== undefined;
  const shown = problem !== undefined && !over && !disabled;
  const usual = children === undefined;
  return (
    <div
      {...picker.zone}
      className={mergeClasses(
        box && [
          "relative ground-ui-surface flex min-h-40 min-w-0 flex-col items-center justify-center gap-2 rounded-ui-md border-dashed p-4 text-center transition-colors duration-ui-fast has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ui-border-focus",
          over
            ? "border-2 border-ui-border-selected bg-ui-brand-subtle"
            : disabled
              ? "border border-ui-border-default bg-ui-bg-disabled text-ui-text-disabled"
              : cx(
                  "border bg-ui-bg-surface",
                  wrong ? "border-ui-error-solid" : "border-ui-border-default",
                ),
        ],
        className,
      )}
    >
      <Picker
        value={{
          input: picker.input,
          invalid: box ? wrong : invalid,
          describedBy: usual && shown && !inField ? id : undefined,
        }}
      >
        {typeof children === "function"
          ? children({
              dragging: over,
              problem,
              clearProblem: picker.clearProblem,
              invalid,
              disabled,
            })
          : (children ?? (
              <>
                <span
                  className={cx(
                    "flex size-10 items-center justify-center rounded-ui-full",
                    !disabled && "bg-ui-brand-muted text-ui-brand-text",
                  )}
                >
                  <Icon size={20} />
                </span>
                <p className={cx("text-ui-md font-ui-medium", !disabled && "text-ui-text-primary")}>
                  {over
                    ? draggingTitle
                    : (title ?? (
                        <>
                          把文件拖到这里，或{" "}
                          <span className={cx(!disabled && "text-ui-brand-text")}>点击选择</span>
                        </>
                      ))}
                </p>
                <Note
                  id={id}
                  problem={shown ? problem : undefined}
                  description={description ?? describeRules(files)}
                  disabled={disabled}
                />
              </>
            ))}
        {box && <DropZoneInput label={label} />}
      </Picker>
    </div>
  );
}

type NoteProps = { id: string; problem?: string; description: ReactNode; disabled: boolean };

/** 最下面一行：平时写限制，没收下时写原因 */
const Note = ({ id, problem, description, disabled }: NoteProps) =>
  problem !== undefined ? (
    <p id={id} role="alert" className="text-ui-xs text-ui-error-text">
      {problem}
    </p>
  ) : (
    description && (
      <p className={cx("text-ui-xs", !disabled && "text-ui-text-secondary")}>{description}</p>
    )
  );

/**
 * 点开选文件的地方，放进 variant 是 plain 的 DropZone。真的 <input type="file">，透明地盖满最近的一个 relative：
 * 点哪里都能打开，键盘和读屏也用得到。焦点描边由那个 relative 写 has-focus-visible:
 */
export function DropZoneInput({ label }: { /** 读屏念的名称 */ label: string }) {
  const picker = useContext(Picker);
  if (!picker) return null;
  const {
    input: { accept, multiple, disabled, busy, take },
    invalid,
    describedBy,
  } = picker;
  return (
    <Field.Control
      disabled={disabled}
      aria-label={label}
      aria-invalid={invalid || undefined}
      {...(describedBy && { "aria-describedby": describedBy })}
      aria-disabled={busy || undefined}
      onClick={(event) => busy && event.preventDefault()}
      onChange={(event) => {
        const box = event.currentTarget;
        const files = Array.from(box.files ?? []);
        // 清空才能再选同一个文件，例如删掉以后又选回来。files 已经另存了一份
        box.value = "";
        take(files);
      }}
      // title 是空的，浏览器就不会在悬停时弹出“未选择任何文件”
      render={<input type="file" accept={accept} multiple={multiple} title="" />}
      className={cx(
        "absolute inset-0 size-full opacity-0",
        disabled || busy ? "pointer-events-none" : "cursor-pointer file:cursor-pointer",
      )}
    />
  );
}
