"use client";

import { FileText, Upload, X } from "lucide-react";
import {
  type Ref,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button } from "@ui/web/button";
import { describeRules, DropZone, type DropZoneProps } from "@ui/web/drop-zone";
import { FeatureIcon } from "@ui/web/feature-icon";
import { Field, type FieldProps } from "@ui/web/field";
import { IconButton } from "@ui/web/icon-button";
import { cx, focusEdge } from "@ui/web/lib";
import { ListRow } from "@ui/web/list-row";
import { ProgressBar } from "@ui/web/progress-bar";
import { formatSize } from "./file-size";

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

export type FileUploadProps = Pick<
  FieldProps,
  "label" | "hideLabel" | "description" | "error" | "required" | "disabled" | "className"
> &
  Pick<DropZoneProps, "accept" | "maxMB" | "max" | "form"> & {
    /** 列在下面的文件，由项目保存 */
    files: readonly UploadFile[];
    /** 选了文件，格式、大小和个数都查过，从这里开始上传。没收下的，组件会写出原因 */
    onSelect: (files: File[]) => void;
    /** 取消上传，或者移除传好的、没传完的 */
    onRemove: (id: string) => void;
    /** 重新上传没传完的那一个。传了才有“重试” */
    onRetry?: (id: string) => void;
    /** 放在表单里时写，提交时带上传好的每一个 */
    name?: string;
    /** 只能用来把焦点移进来，例如提交后停到第一个出错的地方 */
    ref?: Ref<{ focus: () => void }>;
  };

/**
 * 文件上传 FileUpload：点选、拖进来都可以，手机上只写点选。放在页面底色上。
 * 组件只管选文件、检查和显示进度：在 onSelect 里开始上传，把进度写回 files。
 * description 不传时照 accept、maxMB 和 max 写成“支持 PDF、Word、图片，单个不超过 20 MB”。
 * 放在 <form> 里时，还有文件在传就提交，浏览器会拦下并写出原因
 */
export function FileUpload({
  label,
  hideLabel,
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
  // 上一次没收下的原因，再选一次就换掉，表单重置时也去掉
  const [problem, setProblem] = useState("");
  useEffect(() => {
    const reset = (event: Event) => {
      if (!event.defaultPrevented && event.target === input.current?.form) setProblem("");
    };
    document.addEventListener("reset", reset);
    return () => document.removeEventListener("reset", reset);
  }, []);
  // 移除了文件、项目写了新的错误，它就过时了，不能一直盖着。
  // 项目去掉错误时不算：选的几个里有收下的，也有没收下的，原因还要留着
  const [last, setLast] = useState({ count: files.length, error });
  if (last.count !== files.length || last.error !== error) {
    setLast({ count: files.length, error });
    if (files.length < last.count || (error && last.error !== error)) setProblem("");
  }
  const focus = () => input.current?.focus();
  useImperativeHandle(ref, () => ({ focus }), []);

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

  return (
    <Field
      label={label}
      hideLabel={hideLabel}
      description={description ?? describeRules({ accept, maxMB }, max)}
      error={problem || error}
      required={required}
      disabled={disabled}
      className={className}
    >
      <DropZone
        ref={input}
        accept={accept}
        maxMB={maxMB}
        max={max}
        count={files.length}
        onSelect={(picked) => {
          setProblem("");
          onSelect(picked);
        }}
        onReject={(_, message) => setProblem(message)}
        required={required && files.length === 0}
        form={form}
        // 离标题和下面的说明各 12，Field 已经留了 6
        className="py-1.5"
        footer={
          files.length > 0 && (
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
          )
        }
      >
        {({ dragging }) => (
          <>
            <Upload aria-hidden size={28} />
            <div>
              <span className={cx("font-ui-semibold", !disabled && "text-ui-brand-text")}>
                {dragging ? "松开就开始上传" : "选择文件"}
              </span>
              {!dragging && <span className="ml-1 max-ui-tablet:hidden">或拖到这里</span>}
            </div>
          </>
        )}
      </DropZone>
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
    </Field>
  );
}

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
    <ListRow
      as="li"
      ref={row}
      tabIndex={-1}
      aria-labelledby={nameId}
      leading={
        <FeatureIcon icon={<FileText />} size="sm" tone={state === "error" ? "warning" : "brand"} />
      }
      trailing={
        <>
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
        </>
      }
      className={cx(
        "rounded-ui-xl ground-ui-surface bg-ui-bg-surface p-3 shadow-ui-sm forced-colors:border",
        focusEdge,
      )}
      classNames={{ content: "gap-1" }}
    >
      <div id={nameId} className="text-ui-md font-ui-medium text-ui-text-primary">
        {name}
      </div>
      {/* 一直在页面里，传完、没传完时读屏会念出来。几个一起传时要说是哪个 */}
      <div aria-live="polite" className="text-ui-sm">
        {state === "uploading" && (
          <ProgressBar
            hideLabel
            label={`正在上传“${name}”`}
            value={progress}
            classNames={{ track: "h-1 bg-ui-bg-sunken" }}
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
    </ListRow>
  );
}
