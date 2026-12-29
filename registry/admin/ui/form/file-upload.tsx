"use client";

import { Progress as BaseProgress } from "@base-ui/react/progress";
import {
  Download,
  File as FileIcon,
  FileArchive,
  FileCode,
  FileImage,
  FileMusic,
  FileSpreadsheet,
  FileText,
  FileVideoCamera,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useRef } from "react";
import { buttonClass } from "@/components/ui/button";
import {
  describeRules,
  type FileRules,
  formatSent,
  formatSize,
} from "@/components/ui/parts/file-rules";
import { useFocusKeep, useFocusReturn } from "@/components/ui/focus-return";
import { useFieldDisabled, useFieldError } from "@/components/ui/parts/form-item-context";
import { IconButton } from "@/components/ui/icon-button";
import { cx, focusInner, type IconComponent } from "@/components/ui/lib";
import { ProgressTrack } from "@/components/ui/progress";
import { StatusIcon } from "@/components/ui/status-icon";
import {
  FileInput,
  type PickFiles,
  useFilePicker,
  useItemFocus,
} from "@/components/ui/parts/use-file-picker";

export type UploadFile = {
  key: string;
  /** 带后缀的文件名，图标按后缀选 */
  name: string;
  /** 多少字节 */
  size?: number;
  /** 传好以后写在大小前面的，例如读出来的“1,280 行” */
  detail?: string;
  /** 等待、上传中、已上传、失败。上传由使用方做，做到哪一步就传哪一个 */
  state: "waiting" | "uploading" | "done" | "error";
  /** 0 到 100，上传中时传 */
  progress?: number;
  /** 失败的原因，写怎么办，例如“文件超过 20 MB，压缩后再试” */
  error?: string;
};

type Actions = {
  /** 删除，还在上传的由使用方取消。不传就不能删 */
  onRemove?: (key: string) => void;
  onRetry?: (key: string) => void;
  onDownload?: (key: string) => void;
};

export type FileUploadProps = FileRules &
  PickFiles &
  Actions & {
    /** 现有的文件，按先后排 */
    value: readonly UploadFile[];
    /** 最多几个 */
    max?: number;
    /** 一次能不能选几个 */
    multiple?: boolean;
    /** 按钮上的字 */
    label?: string;
    /** 按钮旁边的说明，默认按格式和大小写成“支持 PDF，单个不超过 20 MB”。传 false 就不写 */
    description?: string | false;
    disabled?: boolean;
    error?: boolean;
    className?: string;
  };

/** 文件上传 FileUpload：一个按钮，下面列出文件和进度。真正的上传由使用方做，按进度改 value */
export function FileUpload({
  value,
  accept,
  maxMB,
  max,
  multiple = true,
  label = "选择文件",
  description = describeRules({ accept, maxMB }, "单个"),
  onSelect,
  onReject,
  onRemove,
  onRetry,
  onDownload,
  disabled: own,
  error,
  className,
}: FileUploadProps) {
  const disabled = useFieldDisabled(own);
  const invalid = useFieldError(error);
  const picker = useFilePicker({
    accept,
    maxMB,
    multiple,
    disabled,
    onSelect,
    onReject,
    room: max === undefined ? undefined : Math.max(0, max - value.length),
    full: `最多 ${max} 个文件`,
  });
  // 删掉最后一个时整列都没有了，焦点回到选文件的按钮上
  const box = useRef<HTMLDivElement>(null);
  const focus = useFocusKeep(box, () => box.current?.querySelector("input"));
  return (
    <div
      ref={box}
      {...focus}
      {...picker.zone}
      className={cx("relative flex min-w-0 flex-col gap-2", className)}
    >
      <div className="flex items-center gap-3">
        <span
          className={
            disabled
              ? "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-ui-md bg-ui-bg-disabled px-3 text-ui-md font-medium text-ui-text-disabled forced-colors:border"
              : cx(
                  buttonClass({ variant: "outline" }),
                  "has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ui-border-focus",
                  picker.over && "inset-ring-ui-border-selected!",
                  invalid && !picker.over && "inset-ring-ui-error-solid!",
                )
          }
        >
          <Upload size={16} className="shrink-0" />
          <span aria-hidden>{label}</span>
          <FileInput input={picker.input} label={label} invalid={invalid} />
        </span>
        {picker.problem ? (
          <p role="alert" className="min-w-0 text-ui-xs text-ui-error-text">
            {picker.problem}
          </p>
        ) : (
          description && <p className="min-w-0 text-ui-xs text-ui-text-secondary">{description}</p>
        )}
      </div>
      <UploadFileList
        value={value}
        onRemove={
          disabled
            ? undefined
            : onRemove &&
              ((key) => {
                picker.clearProblem();
                onRemove(key);
              })
        }
        onRetry={disabled ? undefined : onRetry}
        onDownload={onDownload}
      />
    </div>
  );
}

/** 一列上传的文件。文件上传里已经带着；配合拖拽上传时，单独放在它下面 */
export const UploadFileList = (props: UploadFileListProps) =>
  props.value.length > 0 && <List {...props} />;

export type UploadFileListProps = Actions & {
  value: readonly UploadFile[];
  /** 读屏念的名称 */
  label?: string;
  /** 宽的地方排成两列，例如详情页的附件 */
  columns?: 1 | 2;
  className?: string;
};

function List({
  value,
  label = "已选的文件",
  columns = 1,
  className,
  ...actions
}: UploadFileListProps) {
  const box = useRef<HTMLUListElement>(null);
  const focus = useItemFocus(box);
  // 删掉最后一个时整列都没有了，焦点回到进来之前的地方，一般是选文件的那一块
  const back = useFocusReturn(box);
  return (
    <ul
      ref={box}
      {...focus}
      onFocus={(event) => {
        focus.onFocus(event);
        back.onFocus(event);
      }}
      tabIndex={-1}
      aria-label={label}
      className={cx(
        "min-w-0 outline-none",
        columns === 2 ? "grid gap-2 md:grid-cols-2 md:gap-4" : "flex flex-col gap-2",
        className,
      )}
    >
      {value.map((file) => (
        <FileRow key={file.key} file={file} {...actions} />
      ))}
    </ul>
  );
}

/** 上传文件项 */
function FileRow({ file, onRemove, onRetry, onDownload }: Actions & { file: UploadFile }) {
  const { key, name, size, detail, state, progress = 0, error } = file;
  const Icon = iconOf(name);
  const failed = state === "error";
  const done = state === "done";
  const actions = done && (onDownload || onRemove);
  /** 只能下载的是早就传好的附件：不写“已上传”，下载一直露着 */
  const attached = done && onDownload && !onRemove;
  const percent = Math.min(100, Math.max(0, Math.round(progress)));
  const aside = {
    waiting: "等待上传",
    uploading: size === undefined ? `${percent}%` : formatSent(size, percent),
    done: [detail, size !== undefined && formatSize(size)].filter(Boolean).join(" · "),
    error: "",
  }[state];
  return (
    <li
      tabIndex={-1}
      className={cx(
        focusInner,
        "group/file relative flex min-h-12 items-center gap-3 rounded-ui-md px-3 inset-ring transition-colors duration-ui-fast forced-colors:border",
        failed
          ? "bg-ui-error-subtle inset-ring-ui-error-border"
          : "bg-ui-bg-surface inset-ring-ui-border-default",
        actions &&
          "hover:bg-ui-bg-page focus-visible:bg-ui-bg-page has-focus-visible:bg-ui-bg-page",
      )}
    >
      <Icon
        size={20}
        className={cx("shrink-0", failed ? "text-ui-error-text" : "text-ui-text-secondary")}
      />
      <div
        className={cx(
          "flex min-w-0 flex-1 flex-col",
          state === "uploading" && "gap-1",
          failed && "py-1",
        )}
      >
        <div className="flex min-w-0 items-center justify-between gap-3">
          <span title={name} className="truncate text-ui-sm text-ui-text-primary">
            {name}
          </span>
          {aside && <span className="shrink-0 text-ui-xs text-ui-text-secondary">{aside}</span>}
        </div>
        {state === "uploading" && (
          <BaseProgress.Root value={percent} aria-label={`${name}上传进度`}>
            <ProgressTrack className="h-1 rounded-ui-full" />
          </BaseProgress.Root>
        )}
        {failed && (
          <p className="text-ui-xs break-words text-ui-error-text">{error ?? "上传失败，请重试"}</p>
        )}
      </div>
      {done && !attached && (
        <span
          className={cx(
            "flex shrink-0",
            // 鼠标悬停和键盘停到时，换成下载和删除
            actions &&
              "pointer-fine:group-hover/file:hidden pointer-fine:group-focus-visible/file:hidden pointer-fine:group-has-focus-visible/file:hidden",
          )}
        >
          <StatusIcon tone="success" size={16} />
          <span className="sr-only">已上传</span>
        </span>
      )}
      {actions && (
        // 平时看不见，但是 Tab 能停到。触屏没有悬停，一直露着
        <span
          className={cx(
            "flex shrink-0 gap-3",
            !attached &&
              "pointer-fine:not-group-hover/file:not-group-focus-visible/file:not-group-has-focus-visible/file:sr-only",
          )}
        >
          {onDownload && (
            <IconButton
              size="sm"
              icon={Download}
              label={attached ? `下载${name}` : "下载"}
              onClick={() => onDownload(key)}
            />
          )}
          {onRemove && (
            <IconButton size="sm" icon={Trash2} label="删除" onClick={() => onRemove(key)} />
          )}
        </span>
      )}
      {failed && onRetry && (
        <IconButton size="sm" icon={RefreshCw} label="重试" onClick={() => onRetry(key)} />
      )}
      {!done && onRemove && (
        <IconButton
          size="sm"
          icon={X}
          label={state === "uploading" ? "取消上传" : "移除"}
          onClick={() => onRemove(key)}
        />
      )}
    </li>
  );
}

const ICONS: readonly [IconComponent, string][] = [
  [FileSpreadsheet, "xlsx xls csv numbers ods tsv"],
  [FileText, "pdf doc docx pages txt md rtf odt ppt pptx key"],
  [FileImage, "jpg jpeg png gif webp svg bmp heic avif tiff"],
  [FileVideoCamera, "mp4 mov avi mkv webm m4v"],
  [FileMusic, "mp3 wav m4a flac aac ogg"],
  [FileArchive, "zip rar 7z tar gz"],
  [FileCode, "json xml html css js ts yaml yml sql"],
];

/** 图标按后缀分，颜色都一样 */
function iconOf(name: string): IconComponent {
  const suffix = name.split(".").at(-1)?.toLowerCase() ?? "";
  return ICONS.find(([, suffixes]) => suffixes.split(" ").includes(suffix))?.[0] ?? FileIcon;
}
