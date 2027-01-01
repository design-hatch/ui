"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { FileText, Upload, X } from "lucide-react";
import {
  type DragEvent,
  type Ref,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import { FeatureIcon } from "@/components/ui/feature-icon";
import { Field, type FieldTexts } from "@/components/ui/parts/field";
import {
  checkFiles,
  describeRules,
  explainRejected,
  type FileRules,
  formatSize,
} from "@/components/ui/parts/file-rules";
import { IconButton } from "@/components/ui/icon-button";
import { cx, focusEdge, layer, layerHover } from "@/components/ui/lib";
import { ProgressTrack } from "@/components/ui/parts/progress-track";
import { useFieldValue } from "@/components/ui/parts/use-field-value";

export type UploadFile = {
  /** 自己给的编号，传的过程中不要变 */
  id: string;
  name: string;
  /** 多少字节 */
  size?: number;
  state: "uploading" | "done" | "error";
  /** 传了多少，0 到 100 */
  progress?: number;
  /** 没有传完的原因，例如“网络中断，没有传完” */
  error?: string;
  /** 跟着表单交上去的内容，例如服务端给的地址。不写就交 id */
  value?: string;
};

export type FileUploadProps = Omit<FieldTexts, "on"> &
  FileRules & {
    /** 列在下面的文件，由项目保存 */
    files: readonly UploadFile[];
    /** 选了文件，格式、大小和个数都查过，从这里开始上传。没收下的，组件会写出原因 */
    onSelect: (files: File[]) => void;
    /** 取消上传，或者移除传好的、没传完的 */
    onRemove: (id: string) => void;
    /** 重新上传没传完的那一个。传了才有“重试” */
    onRetry?: (id: string) => void;
    /** 最多几个。1 就是只能选一个 */
    max?: number;
    required?: boolean;
    disabled?: boolean;
    /** 放在表单里时写，提交时带上传好的每一个 */
    name?: string;
    /** 写在 <form> 外面时，传那个表单的 id */
    form?: string;
    /** 只能用来把焦点移进来，例如提交后停到第一个出错的地方 */
    ref?: Ref<{ focus: () => void }>;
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
 * 文件上传 FileUpload：点选、拖进来都可以，手机上只写点选。放在页面底色上。
 * 组件只管选文件、检查和显示进度：在 onSelect 里开始上传，把进度写回 files。
 * description 不传时照 accept、maxMB 和 max 写成“支持 PDF、Word、图片，单个不超过 20 MB”。
 * 放在 <form> 里时，还有文件在传就提交，浏览器会拦下并写出原因
 */
export function FileUpload({
  label,
  description,
  error,
  accept,
  maxMB,
  max,
  files,
  onSelect,
  onRemove,
  onRetry,
  required = false,
  disabled = false,
  name,
  form,
  className,
  ref,
}: FileUploadProps) {
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [over, setOver] = useState(false);
  // 上一次没收下的原因，再选一次就换掉，表单重置时也去掉
  const [problem, setProblem] = useFieldValue<string>(undefined, "", input);
  // 移除了文件、项目写了新的错误，它就过时了，不能一直盖着。
  // 项目去掉错误时不算：选的几个里有收下的，也有没收下的，原因还要留着
  const [last, setLast] = useState({ count: files.length, error });
  if (last.count !== files.length || last.error !== error) {
    setLast({ count: files.length, error });
    if (files.length < last.count || (error && last.error !== error)) setProblem("");
  }
  const dragging = over && !disabled;
  const focus = () => input.current?.focus();
  useImperativeHandle(ref, () => ({ focus }), []);

  const take = (picked: readonly File[], folders?: ReadonlySet<string>) => {
    if (picked.length === 0) return;
    const room = max === undefined ? undefined : max - files.length;
    const { accepted, rejected } = checkFiles(picked, { accept, maxMB, room, folders });
    setProblem(explainRejected(rejected, { accept, maxMB, max }));
    if (accepted.length > 0) onSelect(accepted);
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

  // 移除的那一行带着焦点一起消失时，停到接上来的那一行，没有就停到前一行，都没有就回到选文件。
  // 不停在它的按钮上：回车多按一下，就会把后面的也移除
  const gone = useRef<number>(undefined);
  useLayoutEffect(() => {
    if (gone.current === undefined) return;
    const rows = list.current?.children ?? [];
    const next = rows[Math.min(gone.current, rows.length - 1)] as HTMLElement | undefined;
    gone.current = undefined;
    if (next) next.focus();
    else focus();
  });

  // 只有传好的会交上去，还在传、都没传完时不让提交，不然交上去是空的，或者悄悄少了几个
  const waiting = files.some(({ state }) => state === "uploading");
  const failed = required && files.length > 0 && files.every(({ state }) => state === "error");
  const unfinished = waiting
    ? "文件还在上传，传完再提交"
    : failed
      ? "没有传完，请重试或重新选择"
      : "";
  useLayoutEffect(() => {
    input.current?.setCustomValidity(unfinished);
  }, [unfinished]);

  // <fieldset disabled> 只禁用里面的 input，拖进来的要自己看
  const closed = () => input.current?.matches(":disabled") ?? true;

  return (
    <Field
      label={label}
      description={description ?? describeRules({ accept, maxMB }, max)}
      error={problem || error}
      required={required}
      disabled={disabled}
      className={className}
    >
      {/* 列表上也接得住：拖偏一点时，浏览器不会离开这一页去打开那个文件 */}
      <div
        // 离标题和下面的说明各 12，Field 已经留了 6
        className="flex flex-col gap-3 py-1.5"
        onDragOver={(event) => {
          if (!hasFiles(event)) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = closed() ? "none" : "copy";
          setOver(!closed());
        }}
        onDragLeave={(event) => {
          // 移到里面的子元素上不算离开，不然会一闪一闪
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
        }}
        onDrop={(event) => {
          if (!hasFiles(event)) return;
          event.preventDefault();
          setOver(false);
          if (!closed()) take(Array.from(event.dataTransfer.files), foldersOf(event));
        }}
      >
        <div
          className={cx(
            "flex min-h-40 flex-col items-center justify-center gap-3 rounded-ui-2xl p-4 text-center text-ui-lg",
            "has-focus-visible:outline-2 has-focus-visible:outline-ui-border-focus",
            disabled
              ? "relative bg-ui-bg-disabled text-ui-text-disabled"
              : dragging
                ? "relative bg-ui-brand-muted text-ui-brand-text"
                : cx("bg-ui-bg-surface text-ui-text-secondary", layer, layerHover),
          )}
        >
          <Outline
            className={
              disabled
                ? "stroke-ui-border-default stroke-3"
                : cx(
                    "[stroke-dasharray:6_6]",
                    dragging
                      ? "stroke-ui-border-selected stroke-4"
                      : cx(
                          "stroke-3",
                          problem || error ? "stroke-ui-error-text" : "stroke-ui-border-default",
                        ),
                  )
            }
          />
          <Upload aria-hidden size={28} />
          <div>
            <span className={cx("font-semibold", !disabled && "text-ui-brand-text")}>
              {dragging ? "松开就开始上传" : "选择文件"}
            </span>
            {!dragging && <span className="ml-1 max-ui-tablet:hidden">或拖到这里</span>}
          </div>
          {/* 真的文件选择框，透明地盖满整块：点哪里都能打开，键盘和读屏也用得到 */}
          <BaseField.Control
            ref={input}
            render={<input type="file" accept={accept} multiple={max !== 1} title="" />}
            onChange={pick}
            // 选好的已经清空，浏览器检查必填时看不到，有文件时就不用它查了
            required={required && files.length === 0}
            form={form}
            className={cx(
              "absolute inset-0 size-full opacity-0",
              !disabled && "cursor-pointer file:cursor-pointer",
            )}
          />
        </div>
        {files.length > 0 && (
          <ul ref={list} aria-label="已选的文件" className="flex flex-col gap-2">
            {files.map((file, index) => (
              <Row
                key={file.id}
                file={file}
                disabled={disabled}
                onRemove={() => onRemove(file.id)}
                onRetry={onRetry && (() => onRetry(file.id))}
                onGone={() => {
                  gone.current = index;
                }}
              />
            ))}
          </ul>
        )}
        {name &&
          files
            .filter(({ state }) => state === "done")
            .map(({ id, value = id }) => (
              <input
                key={id}
                type="hidden"
                name={name}
                value={value}
                form={form}
                disabled={disabled}
              />
            ))}
      </div>
    </Field>
  );
}

/** 虚线框。CSS 的虚线不能定每一段多长，所以画出来。线有一半在外面被切掉，看到的是一半粗 */
const Outline = ({ className }: { className: string }) => (
  <svg
    aria-hidden
    className="pointer-events-none absolute inset-0 size-full overflow-hidden rounded-[inherit]"
  >
    <rect
      width="100%"
      height="100%"
      className={cx(
        "fill-none [rx:var(--radius-ui-2xl)] forced-colors:stroke-[CanvasText]",
        className,
      )}
    />
  </svg>
);

type RowProps = {
  file: UploadFile;
  disabled: boolean;
  onRemove: () => void;
  onRetry?: () => void;
  /** 带着焦点消失了 */
  onGone: () => void;
};

function Row({
  file: { name, size, state, progress = 0, error },
  disabled,
  onRemove,
  onRetry,
  onGone,
}: RowProps) {
  const row = useRef<HTMLLIElement>(null);
  const nameId = useId();
  const latest = useRef(onGone);
  useLayoutEffect(() => {
    latest.current = onGone;
  });
  useLayoutEffect(() => {
    const element = row.current;
    return () => {
      if (element?.contains(document.activeElement)) latest.current();
    };
  }, []);
  // 点完按钮可能会消失，先把焦点放到这一行上，连按两次回车也只算一次
  const run = (action: () => void) => () => {
    row.current?.focus();
    action();
  };
  return (
    <li
      ref={row}
      tabIndex={-1}
      aria-labelledby={nameId}
      className={cx(
        "flex items-center gap-3 rounded-ui-xl bg-ui-bg-surface p-3 shadow-ui-sm forced-colors:border",
        focusEdge,
      )}
    >
      <FeatureIcon icon={<FileText />} size="sm" tone={state === "error" ? "warning" : "brand"} />
      <div className="flex min-w-0 flex-1 flex-col gap-1 wrap-anywhere">
        <div id={nameId} className="text-ui-md font-medium text-ui-text-primary">
          {name}
        </div>
        {/* 一直在页面里，传完、没传完时读屏会念出来。几个一起传时要说是哪个 */}
        <div aria-live="polite" className="text-ui-sm">
          {state === "uploading" && (
            <ProgressTrack
              label={`正在上传“${name}”`}
              value={progress}
              className="h-1 bg-ui-bg-sunken"
            />
          )}
          {state === "done" && (
            <div className="text-ui-text-secondary">
              <span className="sr-only">“{name}”已上传</span>
              {size !== undefined && formatSize(size)}
            </div>
          )}
          {state === "error" && (
            <div className="text-ui-error-text">
              <span className="sr-only">“{name}”</span>
              {error || (onRetry ? "没有传完，请重试" : "没有传完，请移除后重新选择")}
            </div>
          )}
        </div>
      </div>
      {state === "error" && onRetry && (
        <Button
          variant="ghost"
          size="md"
          disabled={disabled}
          aria-label={`重试上传“${name}”`}
          onClick={run(onRetry)}
        >
          重试
        </Button>
      )}
      <IconButton
        size="sm"
        icon={<X />}
        label={`${state === "uploading" ? "取消上传" : "移除"}“${name}”`}
        tooltip={false}
        disabled={disabled}
        onClick={run(onRemove)}
      />
    </li>
  );
}
