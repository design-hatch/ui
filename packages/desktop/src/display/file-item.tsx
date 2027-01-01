"use client";

import { Folder } from "lucide-react";
import { type ComponentProps, useMemo } from "react";
import { ImageFill } from "../common/image-fill.tsx";
import { cx, type IconComponent } from "../common/lib.ts";
import { iconOfFile } from "../parts/file-icon.ts";
import { FileLabel } from "../common/file-label.tsx";
import { itemDrop } from "../parts/item-look.ts";
import { Grid, type GridGroup, GridItem, type GridProps, GridTitle } from "./grid.tsx";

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
  className,
  ...rest
}: FileItemProps) {
  const Icon = icon ?? (folder ? Folder : iconOfFile(name));
  return (
    <GridItem
      {...rest}
      selected={selected}
      disabled={disabled}
      className={cx(dropping && itemDrop, cut && "opacity-50", className)}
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
        <ImageFill
          src={src}
          icon={icon ?? iconOfFile(name)}
          iconSize={48}
          className={cx("h-24 w-full shrink-0", disabled && "opacity-50")}
        />
      )}
      <GridTitle>
        <FileLabel name={name} folder={folder} />
      </GridTitle>
      {/* 没有说明的也留着这一行的高度，一排里才对得齐 */}
      <span
        className={cx(
          "min-h-4.5 max-w-full truncate text-ui-xs",
          disabled ? "text-ui-text-disabled" : "text-ui-text-tertiary",
        )}
      >
        {detail}
      </span>
    </GridItem>
  );
}

/** 宫格里的一项 */
export type FileEntry = FileContent & {
  key: string;
  /** 点不了，原因写在 detail 里，例如“联网后可用” */
  disabled?: boolean;
};

export type FileGridProps = Omit<
  GridProps<FileEntry & { label: string }>,
  "items" | "groups" | "children" | "itemHeight" | "minItemWidth" | "gap" | "padded" | "role"
> &
  (
    | { items: readonly FileEntry[]; groups?: undefined }
    | { items?: undefined; groups: readonly GridGroup<FileEntry>[] }
  );

const labelled = (file: FileEntry) => ({ ...file, label: file.name });

/**
 * 文件宫格 FileGrid：一格最窄 144，放得下几格就几格。单击选中、双击打开，从空白处拖是框选；
 * 按键、改名、剪切、拖进文件夹和表格、树一样。右键菜单套在外面，一整块只包一层
 */
export function FileGrid({ items, groups, ...props }: FileGridProps) {
  const entries = useMemo(
    () =>
      groups
        ? { groups: groups.map((group) => ({ ...group, items: group.items.map(labelled) })) }
        : { items: items.map(labelled) },
    [items, groups],
  );
  return (
    <Grid
      {...props}
      {...entries}
      role="listbox"
      padded
      gap={16}
      minItemWidth={144}
      // 预览 96、名称 24、说明 18，中间各隔 4，上下各留 8
      itemHeight={162}
    >
      {/* 只取用得到的，页面数据里别的字段不能铺到元素上 */}
      {({ name, detail, folder, src, icon, disabled }) => (
        <FileItem
          name={name}
          detail={detail}
          folder={folder}
          src={src}
          icon={icon}
          disabled={disabled}
        />
      )}
    </Grid>
  );
}
