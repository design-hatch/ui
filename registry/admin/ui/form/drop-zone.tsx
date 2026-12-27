"use client";

import { CloudUpload } from "lucide-react";
import { useContext, useId } from "react";
import { describeRules, type FileRules } from "@/components/ui/parts/file-rules";
import {
  InFormItem,
  useFieldDisabled,
  useFieldError,
} from "@/components/ui/parts/form-item-context";
import { cx } from "@/components/ui/lib";
import { FileInput, type PickFiles, useFilePicker } from "@/components/ui/parts/use-file-picker";

export type DropZoneProps = FileRules &
  PickFiles & {
    /** 一次能不能选几个 */
    multiple?: boolean;
    /** 说明，默认按格式和大小写成“支持 xlsx、csv，不超过 20 MB” */
    description?: string;
    /** 出错的原因，替换说明，写怎么改。格式、大小不对时组件自己会写，这里传另外查出来的，例如“表头和模板不一致” */
    error?: string;
    /** 读屏念的名称。放在表单项里时念表单项的标签 */
    label?: string;
    disabled?: boolean;
    className?: string;
  };

/**
 * 拖拽上传 DropZone：文件是页面主要内容时用，例如导入。可以拖进来、粘贴，也可以点开选。
 * 它只管选，选好的文件用 UploadFileList 列在下面
 */
export function DropZone({
  accept,
  maxMB,
  multiple = false,
  description = describeRules({ accept, maxMB }),
  error,
  label = "选择文件",
  onSelect,
  onReject,
  disabled: own,
  className,
}: DropZoneProps) {
  const disabled = useFieldDisabled(own);
  const picker = useFilePicker({
    accept,
    maxMB,
    multiple,
    disabled,
    onSelect,
    onReject,
  });
  const problem = picker.problem ?? error;
  const invalid = useFieldError(problem ? true : undefined);
  const { over } = picker;
  const shown = problem && !over && !disabled;
  const id = useId();
  const inFormItem = useContext(InFormItem);
  return (
    <div
      {...picker.zone}
      className={cx(
        "relative flex min-h-40 min-w-0 flex-col items-center justify-center gap-2 rounded-ui-md border-dashed p-4 text-center transition-colors duration-ui-fast has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ui-border-focus",
        over ? "border-2 border-ui-border-selected bg-ui-brand-subtle" : "border",
        !over &&
          (disabled
            ? "border-ui-border-default bg-ui-bg-disabled text-ui-text-disabled"
            : cx(
                "bg-ui-bg-surface",
                invalid ? "border-ui-error-solid" : "border-ui-border-default",
              )),
        className,
      )}
    >
      <span
        className={cx(
          "flex size-10 items-center justify-center rounded-ui-full",
          !disabled && "bg-ui-brand-muted text-ui-brand-text",
        )}
      >
        <CloudUpload size={20} />
      </span>
      <p className={cx("text-ui-md font-medium", !disabled && "text-ui-text-primary")}>
        {over ? (
          "松开后开始上传"
        ) : (
          <>
            把文件拖到这里，或{" "}
            <span className={cx(!disabled && "text-ui-brand-text")}>点击选择</span>
          </>
        )}
      </p>
      {shown ? (
        <p id={id} role="alert" className="text-ui-xs text-ui-error-text">
          {problem}
        </p>
      ) : (
        description && (
          <p className={cx("text-ui-xs", !disabled && "text-ui-text-secondary")}>{description}</p>
        )
      )}
      <FileInput
        input={picker.input}
        label={label}
        invalid={invalid}
        describedBy={shown && !inFormItem ? id : undefined}
      />
    </div>
  );
}
