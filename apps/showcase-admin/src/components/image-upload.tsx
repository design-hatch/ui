import { Eye, Image as ImageIcon, Plus, Trash2, X } from "lucide-react";
import { useRef, useState } from "react";
import { describeRules, DropZone, DropZoneInput, type PickFiles } from "@ui/admin/drop-zone";
import { useItemFocus } from "@ui/base-web/focus-return";
import { cx, focusInner, focusOuter, type IconComponent } from "@ui/admin/lib";
import { Spinner } from "@ui/admin/spinner";
import { StatusIcon } from "@ui/admin/status-icon";
import { Tooltip } from "@ui/admin/tooltip";
import { useObjectUrl } from "@ui/admin/use-object-url";

export type UploadImage = {
  key: string;
  /** 图片的名字，读屏念它 */
  name: string;
  /** 等待、上传中、已上传、失败。上传由使用方做，做到哪一步就传哪一个 */
  state: "waiting" | "uploading" | "done" | "error";
  /** 0 到 100，不知道进度时不传 */
  progress?: number;
  /** 失败的原因，悬停时写出来 */
  error?: string;
  /** 已经传好的网址 */
  src?: string;
  /**
   * 刚选的本机文件，还没有网址时用它预览。本机的预览网址由组件建立和释放。
   * 传好以后可以两个都留着，继续用本机的，不会闪一下
   */
  file?: File;
};

type Props = Omit<PickFiles, "room" | "fullMessage" | "busy"> & {
  /** 现有的图片，按先后排 */
  value: readonly UploadImage[];
  /** 最多几张。放满后“上传图片”收起来 */
  max?: number;
  /** 下面的说明，默认按格式和大小写成“支持 JPG、PNG，单张不超过 5 MB”。传 false 就不写 */
  description?: string | false;
  /** 删除，还在上传的由使用方取消。不传就不能删 */
  onRemove?: (key: string) => void;
  onRetry?: (key: string) => void;
  /** 查看大图，大图由使用方打开 */
  onView?: (key: string) => void;
  disabled?: boolean;
  error?: boolean;
  className?: string;
};

/** 图片上传 ImageUpload：选图、看进度、删除和重试。真正的上传由使用方做，按进度改 value */
export function ImageUpload({
  value,
  accept = "image/jpeg,image/png",
  maxMB,
  max,
  multiple = true,
  description = describeRules({ accept, maxMB }, "单张"),
  onRemove,
  onRetry,
  onView,
  className,
  ...files
}: Props) {
  const box = useRef<HTMLDivElement>(null);
  const focus = useItemFocus(box);
  const full = max !== undefined && value.length >= max;
  return (
    <div
      ref={box}
      {...focus}
      tabIndex={-1}
      className={cx("relative min-w-0 outline-none", className)}
    >
      <DropZone
        {...files}
        variant="plain"
        accept={accept}
        maxMB={maxMB}
        multiple={multiple}
        room={max === undefined ? undefined : Math.max(0, max - value.length)}
        fullMessage={`最多 ${max} 张`}
        className="flex flex-col gap-2"
      >
        {({ dragging, problem, clearProblem, invalid, disabled }) => (
          <>
            <ul className="flex flex-wrap gap-2">
              {value.map((image) => (
                <li
                  key={image.key}
                  tabIndex={-1}
                  className={cx("group/tile relative size-24 rounded-ui-md", focusOuter)}
                >
                  <Tile
                    image={image}
                    onView={onView && (() => onView(image.key))}
                    onRetry={disabled ? undefined : onRetry && (() => onRetry(image.key))}
                    onRemove={
                      disabled || !onRemove
                        ? undefined
                        : () => {
                            clearProblem();
                            onRemove(image.key);
                          }
                    }
                  />
                </li>
              ))}
              {!full && (
                <li
                  tabIndex={-1}
                  className={cx(
                    focusInner,
                    "relative flex size-24 flex-col items-center justify-center gap-1 rounded-ui-md border border-dashed text-ui-xs transition-colors duration-ui-fast has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ui-border-focus",
                    disabled
                      ? "border-ui-border-default bg-ui-bg-disabled text-ui-text-disabled"
                      : dragging
                        ? "border-ui-border-selected bg-ui-brand-subtle text-ui-brand-text"
                        : cx(
                            "bg-ui-bg-surface text-ui-text-secondary hover:border-ui-border-selected hover:bg-ui-brand-subtle hover:text-ui-brand-text",
                            invalid ? "border-ui-error-solid" : "border-ui-border-default",
                          ),
                  )}
                >
                  <Plus size={20} />
                  <span aria-hidden>上传图片</span>
                  <DropZoneInput label="上传图片" />
                </li>
              )}
            </ul>
            {(problem || description || max !== undefined) && (
              <div className="flex gap-1 text-ui-xs text-ui-text-secondary">
                {problem ? (
                  <p role="alert" className="text-ui-error-text">
                    {problem}
                  </p>
                ) : (
                  description && <p>{description}</p>
                )}
                {max !== undefined && (
                  <p className="font-ui-number">
                    <span className="sr-only">已有 </span>
                    {value.length}/{max}
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </DropZone>
    </div>
  );
}

type TileProps = {
  image: UploadImage;
  onView?: () => void;
  onRetry?: () => void;
  onRemove?: () => void;
};

/** 上传图片项。外面的 li 是 group/tile */
function Tile({ image, onView, onRetry, onRemove }: TileProps) {
  const { name, state, progress, error } = image;
  if (state === "done")
    return (
      <div className="relative size-full overflow-hidden rounded-ui-md bg-ui-bg-sunken forced-colors:border">
        <Preview image={image} />
        {(onView || onRemove) && (
          <div
            className={cx(
              "absolute inset-0 flex flex-col items-center justify-center gap-3 bg-ui-bg-media-overlay text-ui-text-on-media opacity-0 transition-opacity duration-ui-fast",
              "group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100 group-has-focus-visible/tile:opacity-100",
              // 触屏没有悬停，一直露着。整块盖住就看不到图了，所以只留底下一条
              "pointer-coarse:top-auto pointer-coarse:h-8 pointer-coarse:flex-row pointer-coarse:gap-6 pointer-coarse:opacity-100",
            )}
          >
            {onView && (
              <MediaButton icon={Eye} label="查看" name={name} size={16} onClick={onView} />
            )}
            {onRemove && (
              <MediaButton icon={Trash2} label="删除" name={name} size={16} onClick={onRemove} />
            )}
          </div>
        )}
      </div>
    );
  const failed = state === "error";
  const body = failed ? (
    <>
      <StatusIcon tone="error" />
      {onRetry ? "点击重试" : "上传失败"}
    </>
  ) : (
    <>
      <span className="sr-only">{name}</span>
      {state === "uploading" && <Spinner />}
      <span className={cx(progress !== undefined && "font-ui-number", "font-ui-medium")}>
        {state === "waiting"
          ? "等待上传"
          : progress === undefined
            ? "上传中"
            : `${Math.round(progress)}%`}
      </span>
    </>
  );
  const look = cx(
    "flex size-full flex-col items-center justify-center rounded-ui-md text-ui-xs forced-colors:border",
    failed
      ? "gap-1 bg-ui-error-subtle font-ui-medium text-ui-error-text inset-ring inset-ring-ui-error-border"
      : "gap-2 bg-ui-bg-sunken text-ui-text-secondary",
  );
  return (
    <>
      {failed && onRetry ? (
        <Tooltip label={error} disabled={!error}>
          <button
            type="button"
            aria-label={`${name}上传失败${error ? `：${error}` : ""}，点击重试`}
            onClick={onRetry}
            className={cx(look, focusInner)}
          >
            {body}
          </button>
        </Tooltip>
      ) : (
        <div className={look}>
          {body}
          {failed && (
            <span className="sr-only">
              {name}
              {error && `：${error}`}
            </span>
          )}
        </div>
      )}
      {onRemove && (
        <span className="absolute top-1 right-1 flex text-ui-text-secondary opacity-0 transition-opacity duration-ui-fast group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100 group-has-focus-visible/tile:opacity-100 pointer-coarse:opacity-100">
          <MediaButton
            icon={X}
            label={failed ? "移除" : "取消上传"}
            name={name}
            size={14}
            onClick={onRemove}
          />
        </span>
      )}
    </>
  );
}

type MediaButtonProps = {
  icon: IconComponent;
  label: string;
  name: string;
  size: number;
  onClick: () => void;
};

/** 盖在图片上的图标按钮。图标小，点按的范围往外扩 6 */
const MediaButton = ({ icon: Icon, label, name, size, onClick }: MediaButtonProps) => (
  <Tooltip label={label} placement="right">
    <button
      type="button"
      aria-label={`${label}${name}`}
      onClick={onClick}
      className="relative rounded-ui-xs outline-current after:absolute after:-inset-1.5 focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <Icon size={size} />
    </button>
  </Tooltip>
);

function Preview({ image: { name, src, file } }: { image: UploadImage }) {
  const local = useObjectUrl(file);
  const url = local ?? src;
  // 记下哪个网址打不开，换了网址会再试
  const [broken, setBroken] = useState<string>();
  if (url && url !== broken)
    return (
      <img
        src={url}
        alt={name}
        // 浏览器会把页面上的图片当成文件拖出去，再放回来就传了第二遍
        draggable={false}
        onError={() => setBroken(url)}
        className="size-full object-cover"
      />
    );
  return (
    <span
      role="img"
      aria-label={name}
      className="flex size-full items-center justify-center text-ui-text-tertiary"
    >
      {/* 本机文件要等一下才有预览，先空着，免得闪一下图标 */}
      {(!file || broken) && <ImageIcon size={20} />}
    </span>
  );
}
