"use client";

import { ArrowDownToLine, FileX, Upload } from "lucide-react";
import { type ReactNode, useId, useRef, useState } from "react";
import { cx, type IconComponent, mergeClasses } from "../common/lib.ts";
import { describeRules } from "../parts/file-rules.ts";
import type { FileDrag } from "../parts/drop-zones.ts";
import { type FilesDrop, useFilesDrop } from "../common/use-files-drop.ts";

const overLook = "border-2 border-dashed border-ui-border-selected bg-ui-brand-subtle";
const errorLook = "border-2 border-dashed border-ui-error-text bg-ui-error-subtle";

export type DropZoneProps = FilesDrop & {
  /** 平时的标题 */
  title?: string;
  /** 平时的说明，默认按格式和大小写成“支持 PDF、PNG、JPG，单个不超过 50 MB” */
  description?: string;
  /** 文件拖在上面、松开就能收下时的标题，默认写一共几个：“松开即可添加 3 个文件” */
  draggingTitle?: string;
  /** 禁用时的标题 */
  disabledTitle?: string;
  /** 不能上传的原因，禁用时替换说明，例如“当前没有上传权限” */
  disabledReason?: string;
  /** 另外查出来的错误，例如“表头和模板不一致”。格式、大小不对时组件自己会写 */
  error?: string;
  /** 有 error 时的标题 */
  errorTitle?: string;
  /**
   * 里面的图标和两行字全换掉，例如一张封面。写成函数能知道文件是不是正拖在上面。
   * 点哪里都会打开选文件，里面另有按钮时写 relative z-1
   */
  children?: ReactNode | ((state: DropZoneState) => ReactNode);
  /** 例如 w-96、min-h-60 */
  className?: string;
};

export type DropZoneState = {
  /** 正拖在上面，松开就能收下 */
  dragging: boolean;
};

/**
 * 拖放区 DropZone：把文件拖进来、粘贴，或者点开选。默认整个窗口都能接，拖到窗口上时才高亮。
 * 它只管选，选好的交给 onSelect。一屏里有几个时写 scope="self"，各接各的
 */
export function DropZone({
  title = "拖入文件，或点按选择",
  description,
  draggingTitle,
  disabledTitle = "暂时不能上传",
  disabledReason,
  error,
  errorTitle = "没有加上",
  children,
  className,
  ...options
}: DropZoneProps) {
  const { accept, multiple = true, disabled = false } = options;
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const { drag, problem, take, paste } = useFilesDrop(box, options);
  const wrong = disabled || (drag && !drag.problem) ? undefined : (drag?.problem ?? problem);
  const failed = Boolean(wrong || (error && !drag && !disabled));
  const over = Boolean(drag && !drag.problem);
  const usual = description ?? describeRules(options);
  const reason = disabled
    ? (disabledReason ?? usual)
    : over
      ? usual
      : (wrong?.reason ?? error ?? usual);
  return (
    <div
      ref={box}
      onPaste={(event) => {
        if (event.clipboardData.files.length === 0) return;
        event.preventDefault();
        paste(event.clipboardData);
      }}
      className={mergeClasses(
        "group/drop relative flex min-w-0 min-h-44 flex-col items-center justify-center gap-2 rounded-ui-lg p-4 text-center",
        "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ui-border-focus",
        over
          ? overLook
          : failed
            ? errorLook
            : cx(
                "border border-dashed border-ui-border-default",
                disabled
                  ? "bg-ui-bg-disabled"
                  : "bg-ui-bg-page ground-ui-page in-[fieldset:disabled]:bg-ui-bg-disabled",
              ),
        className,
      )}
    >
      {children === undefined ? (
        <DropText
          icon={over ? ArrowDownToLine : failed ? FileX : Upload}
          look={disabled ? "disabled" : over ? "over" : failed ? "error" : "usual"}
          title={
            disabled
              ? disabledTitle
              : over
                ? (draggingTitle ?? dropTitle(drag))
                : (wrong?.title ?? (error && !drag ? errorTitle : title))
          }
          reason={reason}
          id={id}
        />
      ) : (
        <>
          {typeof children === "function" ? children({ dragging: over }) : children}
          {/* 看得见的字归页面写，限制和没收下的原因照样念 */}
          <span id={id} aria-live="polite" className="sr-only">
            {reason}
          </span>
        </>
      )}
      {/* 真的选文件的控件，透明地盖满：点哪里都能打开，键盘和读屏也用得到 */}
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        aria-label={title}
        aria-describedby={reason ? id : undefined}
        aria-invalid={failed || undefined}
        // 空的 title，悬停时就不会弹出“未选择任何文件”
        title=""
        onChange={({ currentTarget: input }) => {
          const files = Array.from(input.files ?? []);
          // 清空才能再选同一个文件
          input.value = "";
          take(files);
        }}
        className="absolute inset-0 size-full cursor-default opacity-0 file:cursor-default disabled:pointer-events-none"
      />
    </div>
  );
}

export type DropCoverProps = Omit<FilesDrop, "scope"> & {
  /** 松开会怎样，例如“松开，添加到‘会议记录’”。不写时是“松开即可添加 3 个文件” */
  title?: string;
  /** 下面一行。写了 title 时默认是一共几个文件 */
  description?: string;
  /** 外壳自己接管了拖放、网页收不到的，正拖着文件时由外面告诉它一共几个。收得到的不用传 */
  drag?: FileDrag | null;
  /** 只用来排布。默认离四边 8 */
  className?: string;
};

/**
 * 盖在内容上的放置区：平时看不见，从系统里拖文件到窗口上时才出现。外面要有一个 relative。
 * 拖到能放的文件夹上时它会让开，只亮那个文件夹。没有收下的用 onReject 弹轻提示
 */
export function DropCover({
  title,
  description,
  drag: told = null,
  className,
  ...options
}: DropCoverProps) {
  const box = useRef<HTMLDivElement>(null);
  const { drag: own } = useFilesDrop(box, options, { cover: true });
  const drag = own ?? told;
  // 淡出的时候还写着原来的字
  const [last, setLast] = useState<FileDrag>({ count: undefined });
  if (drag && drag !== last) setLast(drag);
  const { problem, count } = drag ?? last;
  return (
    <div
      ref={box}
      aria-hidden
      className={mergeClasses(
        "pointer-events-none absolute z-2 inset-2 flex flex-col items-center justify-center gap-2 rounded-ui-lg p-4 text-center transition-opacity duration-ui-fast",
        drag ? "opacity-100 ease-ui-enter" : "opacity-0 ease-ui-exit",
        problem ? errorLook : overLook,
        className,
      )}
    >
      <DropText
        icon={problem ? FileX : ArrowDownToLine}
        look={problem ? "error" : "over"}
        title={problem?.title ?? title ?? dropTitle(drag ?? last)}
        reason={problem?.reason ?? description ?? (title && count ? `${count} 个文件` : undefined)}
      />
    </div>
  );
}

const dropTitle = (drag: FileDrag | null) =>
  drag?.count ? `松开即可添加 ${drag.count} 个文件` : "松开即可添加";

const COLORS = {
  usual: [
    "text-ui-text-secondary in-[fieldset:disabled]:text-ui-text-disabled",
    "text-ui-text-primary in-[fieldset:disabled]:text-ui-text-disabled",
    "text-ui-text-secondary in-[fieldset:disabled]:text-ui-text-disabled",
  ],
  over: ["text-ui-brand-text", "text-ui-brand-text", "text-ui-text-secondary"],
  error: ["text-ui-error-text", "text-ui-error-text", "text-ui-text-secondary"],
  disabled: ["text-ui-text-disabled", "text-ui-text-disabled", "text-ui-text-disabled"],
} as const;

type DropTextProps = {
  icon: IconComponent;
  look: keyof typeof COLORS;
  title: string;
  reason: string | undefined;
  id?: string;
};

/** 图标、标题和一行说明 */
function DropText({ icon: Icon, look, title, reason, id }: DropTextProps) {
  const [iconColor, titleColor, reasonColor] = COLORS[look];
  return (
    <>
      <Icon size={24} className={cx("shrink-0", iconColor)} />
      {/* 一直在页面里，出错时读屏才会念 */}
      <div aria-live="polite" className="flex max-w-full flex-col gap-2 wrap-anywhere">
        <span className={cx("text-ui-sm font-ui-medium", titleColor)}>{title}</span>
        {reason && (
          <span id={id} className={cx("text-ui-xs", reasonColor)}>
            {reason}
          </span>
        )}
      </div>
    </>
  );
}
