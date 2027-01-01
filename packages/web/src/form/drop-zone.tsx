"use client";

import { Field as BaseField } from "@base-ui/react/field";
import {
  type DragEvent,
  type ReactNode,
  type Ref,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cx, layer, layerHover, mergeClasses } from "../common/lib.ts";
import {
  checkFiles,
  describeRules,
  explainRejected,
  type FileRules,
  type RejectedFile,
} from "../parts/file-rules.ts";

export { describeRules };

export type DropZoneProps = FileRules & {
  /** 选了文件，格式、大小和个数都查过。从这里开始上传，它自己不上传 */
  onSelect: (files: File[]) => void;
  /** 有文件没有收下，在 onSelect 后面执行。message 是写好的一句，说清是哪个、怎么改，可以直接放进 Field 的 error */
  onReject?: (rejected: RejectedFile[], message: string) => void;
  /** 最多几个。1 就是只能选一个 */
  max?: number;
  /** 已经选了几个，和 max 一起算还能放几个 */
  count?: number;
  /** 虚线框里的内容，从上往下排在正中。拖着文件停在上面时要换一句话的，写成函数 */
  children: ReactNode | ((dragging: boolean) => ReactNode);
  /** 框下面的内容，例如选好的文件。拖偏了落在它上面也收得下，浏览器不会离开这一页去打开那个文件 */
  footer?: ReactNode;
  /** 读屏念的名称。放在 Field 里时念 Field 的标题，不用写 */
  label?: string;
  /** 已经有文件时传 false：选好的不留在文件选择框里，浏览器看不到 */
  required?: boolean;
  disabled?: boolean;
  /** 写在 <form> 外面时，传那个表单的 id */
  form?: string;
  /** 只用来排布 */
  className?: string;
  classNames?: {
    /** 虚线框：最小高、留白、间隔 */
    box?: string;
  };
  /** 里面真的文件选择框：移焦点用 focus，还没传完、不让提交时用 setCustomValidity */
  ref?: Ref<HTMLInputElement>;
};

/** 拖的是不是文件。拖文字、链接时不管 */
const hasFiles = ({ dataTransfer }: DragEvent) => dataTransfer.types.includes("Files");

const foldersOf = ({ dataTransfer }: DragEvent) =>
  new Set(
    Array.from(dataTransfer.items, (item) => item.webkitGetAsEntry())
      .filter((entry) => entry?.isDirectory)
      .map((entry) => entry?.name ?? ""),
  );

/**
 * 拖放区 DropZone：把文件拖进来，或者点开选。只管选和检查，放什么字、怎么列出选好的由应用写。
 * 放进 Field，标题、说明和错误由 Field 写，出错和禁用的样子跟着它；限制用 describeRules 写成一句话
 */
export function DropZone({
  accept,
  maxMB,
  max,
  count = 0,
  onSelect,
  onReject,
  children,
  footer,
  label,
  required,
  disabled,
  form,
  className,
  classNames,
  ref,
}: DropZoneProps) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  useImperativeHandle(ref, () => input.current as HTMLInputElement, []);

  const take = (picked: readonly File[], folders?: ReadonlySet<string>) => {
    if (picked.length === 0) return;
    const room = max === undefined ? undefined : max - count;
    const { accepted, rejected } = checkFiles(picked, { accept, maxMB, room, folders });
    if (accepted.length > 0) onSelect(accepted);
    if (rejected.length > 0)
      onReject?.(rejected, explainRejected(rejected, { accept, maxMB, max }));
  };
  const pick = () => {
    const box = input.current;
    const picked = Array.from(box?.files ?? []);
    // 清空才能再选同一个文件，例如移除以后又选回来
    if (box) box.value = "";
    take(picked);
  };
  // 脚本接上之前已经能选了，接上后补上
  useLayoutEffect(pick, []);

  // 禁用的是 Field 或者外面的 <fieldset> 时，只有里面的 input 知道
  const closed = () => input.current?.matches(":disabled") ?? true;

  return (
    <div
      className={mergeClasses("flex min-w-0 flex-col gap-3", className)}
      onDragOver={(event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = closed() ? "none" : "copy";
        setDragging(!closed());
      }}
      onDragLeave={(event) => {
        // 移到里面的子元素上不算离开，不然会一闪一闪
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        setDragging(false);
        if (!closed()) take(Array.from(event.dataTransfer.files), foldersOf(event));
      }}
    >
      <div
        className={mergeClasses(
          "group/drop flex min-h-40 flex-col items-center justify-center gap-3 rounded-ui-2xl p-4 text-center text-ui-lg",
          "has-focus-visible:outline-2 has-focus-visible:outline-ui-border-focus",
          dragging
            ? "relative bg-ui-brand-muted text-ui-brand-text"
            : cx("bg-ui-bg-surface text-ui-text-secondary", layer, layerHover),
          "has-[input:disabled]:bg-ui-bg-disabled has-[input:disabled]:text-ui-text-disabled has-[input:disabled]:after:hidden",
          classNames?.box,
        )}
      >
        <Outline dragging={dragging} />
        {typeof children === "function" ? children(dragging) : children}
        {/* 真的文件选择框，透明地盖满整块：点哪里都能打开，键盘和读屏也用得到 */}
        <BaseField.Control
          ref={input}
          render={<input type="file" accept={accept} multiple={max !== 1} title="" />}
          aria-label={label}
          onChange={pick}
          required={required}
          disabled={disabled}
          form={form}
          className="absolute inset-0 size-full cursor-pointer opacity-0 file:cursor-pointer disabled:cursor-default disabled:file:cursor-default"
        />
      </div>
      {footer}
    </div>
  );
}

/** 虚线框。CSS 的虚线不能定每一段多长，所以画出来。线有一半在外面被切掉，看到的是一半粗 */
const Outline = ({ dragging }: { dragging: boolean }) => (
  <svg
    aria-hidden
    className="pointer-events-none absolute inset-0 size-full overflow-hidden rounded-[inherit]"
  >
    <rect
      width="100%"
      height="100%"
      className={cx(
        "fill-none [rx:var(--radius-ui-2xl)] [stroke-dasharray:6_6] forced-colors:stroke-[CanvasText]",
        dragging
          ? "stroke-ui-border-selected stroke-4"
          : cx(
              "stroke-ui-border-default stroke-3",
              "not-forced-colors:group-has-[input:enabled[data-invalid]]/drop:stroke-ui-error-text group-has-[input:disabled]/drop:[stroke-dasharray:none]",
            ),
      )}
    />
  </svg>
);
