"use client";

import { Folder } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import {
  contentSelected,
  cx,
  focusInner,
  type IconComponent,
  placeSelected,
} from "@/components/ui/lib";
import { iconOfFile } from "@/components/ui/parts/file-icon";
import { FileLabel } from "@/components/ui/parts/file-label";
import { Thumb } from "@/components/ui/parts/thumb";

export type FileContent = {
  /** 带后缀的文件名，图标按后缀选 */
  name: string;
  /** 名称下面的小字，例如 86 KB、12 项 */
  detail?: string;
  /** 是文件夹：能把别的拖进来 */
  folder?: boolean;
  /** 图片的缩略图地址。还没有时传 null，画渐变的占位 */
  src?: string | null;
  /** 不按后缀选图标时传 */
  icon?: IconComponent;
};

export type FileItemProps = FileContent &
  Omit<ComponentProps<"div">, "children" | "title"> & {
    selected?: boolean;
    /** 已经剪切、还没粘贴：变淡 */
    cut?: boolean;
    /** 正拖着东西停在这个文件夹上，松手就放进来 */
    dropping?: boolean;
    disabled?: boolean;
    /** 正在改名时，换掉名称的输入框 */
    field?: ReactNode;
  };

/**
 * 文件项 FileItem：宫格里的一个文件、文件夹或图片。只管样子，
 * 选中、键盘、改名、拖动都由外面的 FileGrid 管；列表里用表格或列表项
 */
export function FileItem({
  name,
  detail,
  folder = false,
  src,
  icon,
  selected = false,
  cut = false,
  dropping = false,
  disabled = false,
  field,
  className,
  ...rest
}: FileItemProps) {
  const Icon = icon ?? (folder ? Folder : iconOfFile(name));
  return (
    <div
      {...rest}
      data-picked={selected || undefined}
      className={cx(
        "relative flex min-w-0 flex-col items-center gap-1 rounded-ui-lg p-2 select-none",
        focusInner,
        dropping
          ? "bg-ui-brand-subtle outline-2 -outline-offset-2 outline-ui-border-selected"
          : selected
            ? contentSelected
            : !disabled && "hover:bg-ui-bg-hover",
        cut && "*:opacity-50",
        className,
      )}
    >
      {src === undefined ? (
        <span className="flex h-24 w-full shrink-0 items-center justify-center">
          <Icon
            size={48}
            className={
              disabled
                ? "text-ui-text-disabled"
                : folder
                  ? "text-ui-brand-text"
                  : "text-ui-text-tertiary"
            }
          />
        </span>
      ) : (
        <Thumb
          src={src}
          icon={icon ?? iconOfFile(name)}
          iconSize={48}
          className={cx("h-24 w-full shrink-0", disabled && "opacity-50")}
        />
      )}
      {field ?? (
        <span
          data-name=""
          className={cx(
            "flex min-h-6 max-w-full items-center rounded-ui-sm px-2 text-ui-sm",
            disabled ? "text-ui-text-disabled" : selected ? placeSelected : "text-ui-text-primary",
          )}
        >
          <FileLabel name={name} folder={folder} />
        </span>
      )}
      {/* 没有说明的也留着这一行的高度，一排里才对得齐 */}
      <span
        className={cx(
          "min-h-4.5 max-w-full truncate text-ui-xs",
          disabled ? "text-ui-text-disabled" : "text-ui-text-tertiary",
        )}
      >
        {detail}
      </span>
    </div>
  );
}
