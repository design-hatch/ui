import { Camera, Upload } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@ui/admin/avatar";
import { buttonClass } from "@ui/admin/button";
import {
  describeRules,
  DropZone,
  DropZoneInput,
  type DropZoneState,
  type PickFiles,
} from "@ui/admin/drop-zone";
import { cx } from "@ui/admin/lib";
import { Spinner } from "@ui/admin/spinner";
import { useObjectUrl } from "@ui/admin/use-object-url";

type Props = Pick<PickFiles, "accept" | "maxMB" | "onReject"> & {
  /** 传了就排成一行：头像、说明，右边是“更换头像”按钮，资料页用。没有图片时写姓名的第一个字 */
  name?: string;
  /** 现在的头像网址。没有就显示相机图标 */
  src?: string;
  /** 刚裁好、还没有网址的本机图片。预览网址由组件建立和释放 */
  file?: File;
  /** 正在上传。这时不能再选 */
  uploading?: boolean;
  /**
   * 选好了一张，格式和大小都查过。头像要先裁成方的再保存：
   * 在这里打开使用方自己的裁剪，裁完再上传，组件不带裁剪
   */
  onSelect: (file: File) => void;
  disabled?: boolean;
  error?: boolean;
  className?: string;
};

/** 头像上传 AvatarUpload：点头像换一张。资料页传 name，排成一行，用按钮换 */
export function AvatarUpload({
  name,
  src,
  file,
  uploading = false,
  accept = "image/jpeg,image/png",
  maxMB,
  onSelect,
  className,
  ...rest
}: Props) {
  const local = useObjectUrl(file);
  const look = { name, url: local ?? src, uploading, hint: describeRules({ accept, maxMB }) };
  return (
    <DropZone
      {...rest}
      variant="plain"
      accept={accept}
      maxMB={maxMB}
      busy={uploading}
      onSelect={([next]) => next && onSelect(next)}
      className={cx(
        name === undefined ? "relative flex w-fit flex-col gap-2" : "flex items-center gap-4",
        className,
      )}
    >
      {(state) =>
        name === undefined ? (
          <Round {...look} {...state} />
        ) : (
          <Line {...look} {...state} name={name} />
        )
      }
    </DropZone>
  );
}

type LookProps = DropZoneState & { url?: string; uploading: boolean; hint: string };

/** 头像、说明、按钮排成一行 */
const Line = ({
  name,
  url,
  uploading,
  hint,
  dragging,
  problem,
  invalid,
  disabled,
}: LookProps & { name: string }) => (
  <>
    <span aria-busy={uploading || undefined} className="flex shrink-0">
      {uploading ? (
        <span className="flex size-16 items-center justify-center rounded-ui-full bg-ui-bg-sunken forced-colors:border">
          <Spinner size={24} />
        </span>
      ) : (
        <Avatar name={name} image={url} size="xl" />
      )}
    </span>
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <p className="text-ui-md font-ui-medium text-ui-text-primary">头像</p>
      {problem ? (
        <p role="alert" className="text-ui-sm text-ui-error-text">
          {problem}
        </p>
      ) : (
        <p className="text-ui-sm text-ui-text-secondary">{hint}。</p>
      )}
    </div>
    <span
      className={
        disabled
          ? "relative inline-flex h-8 shrink-0 items-center gap-1.5 rounded-ui-md bg-ui-bg-disabled px-3 text-ui-md font-ui-medium text-ui-text-disabled forced-colors:border"
          : cx(
              buttonClass({ variant: "outline" }),
              "relative has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ui-border-focus",
              dragging && "inset-ring-ui-border-selected!",
              invalid && !dragging && "inset-ring-ui-error-solid!",
            )
      }
    >
      <Upload size={16} className="shrink-0" />
      <span aria-hidden>更换头像</span>
      <DropZoneInput label={uploading ? "正在上传头像" : "更换头像"} />
    </span>
  </>
);

/** 只有一个圆，点它换 */
function Round({ url, uploading, dragging, problem, invalid, disabled }: LookProps) {
  const [broken, setBroken] = useState<string>();
  const shown = !uploading && !!url && url !== broken;
  return (
    <>
      <div
        aria-busy={uploading || undefined}
        className={cx(
          "group/avatar relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-ui-full transition-colors duration-ui-fast has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ui-border-focus",
          uploading
            ? "bg-ui-bg-sunken forced-colors:border"
            : shown
              ? invalid && "ring-2 ring-ui-error-solid"
              : cx(
                  "border border-dashed",
                  disabled
                    ? "border-ui-border-default bg-ui-bg-disabled text-ui-text-disabled"
                    : dragging
                      ? "border-ui-border-selected bg-ui-brand-subtle text-ui-brand-text"
                      : cx(
                          "bg-ui-bg-surface text-ui-text-secondary hover:border-ui-border-selected hover:bg-ui-brand-subtle hover:text-ui-brand-text",
                          invalid ? "border-ui-error-solid" : "border-ui-border-default",
                        ),
                ),
        )}
      >
        {uploading ? (
          <Spinner size={24} />
        ) : shown ? (
          <>
            <img
              src={url}
              alt=""
              draggable={false}
              onError={() => setBroken(url)}
              className="size-full object-cover"
            />
            {!disabled && (
              <span
                className={cx(
                  "absolute inset-0 flex items-center justify-center bg-ui-bg-media-overlay text-ui-text-on-media opacity-0 transition-opacity duration-ui-fast group-hover/avatar:opacity-100 group-has-focus-visible/avatar:opacity-100",
                  // 触屏没有悬停，一直露着。只留底下一条，不盖住脸
                  "pointer-coarse:top-auto pointer-coarse:h-7 pointer-coarse:opacity-100",
                  dragging && "opacity-100",
                )}
              >
                <Camera size={20} />
              </span>
            )}
          </>
        ) : (
          <Camera size={20} />
        )}
        <DropZoneInput label={uploading ? "正在上传头像" : shown ? "更换头像" : "上传头像"} />
      </div>
      {problem && (
        <p role="alert" className="text-ui-xs text-ui-error-text">
          {problem}
        </p>
      )}
    </>
  );
}
