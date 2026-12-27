"use client";

import { Field } from "@base-ui/react/field";
import { type ClipboardEvent, type DragEvent, type RefObject, useRef, useState } from "react";
import {
  checkFiles,
  explainRejected,
  type FileRules,
  type Noun,
  type RejectedFile,
} from "@/components/ui/parts/file-rules";
import { useFocusKeep } from "@/components/ui/focus-return";
import { cx } from "@/components/ui/lib";

// 四种上传共用：点开选、拖进来、粘贴都走 take 这一条路，检查完再交出去

/** 使用方要接的两个回调 */
export type PickFiles = {
  /** 选了文件，格式、大小和个数都查过。从这里开始上传，组件自己不上传 */
  onSelect: (files: File[]) => void;
  /** 有文件没有收下。原因组件已经写出来了，这里用来另外记录或提示 */
  onReject?: (rejected: RejectedFile[]) => void;
};

type PickerOptions = FileRules &
  PickFiles & {
    noun?: Noun;
    /** 还能放几个 */
    room?: number;
    /** 放满了说的话 */
    full?: string;
    /** 一次能不能选几个。拖进来和粘贴的也照它检查 */
    multiple?: boolean;
    disabled: boolean;
    /** 暂时不收，例如正在上传。和禁用不同：输入框不停用，键盘焦点留得住 */
    busy?: boolean;
  };

/** 拖的是不是文件。拖文字、链接时不管 */
const hasFiles = ({ dataTransfer }: DragEvent) => dataTransfer.types.includes("Files");

/** 拖进来的里面，哪些名字是文件夹。它在 files 里看起来也是一个文件 */
const foldersOf = ({ dataTransfer }: DragEvent) =>
  new Set(
    Array.from(dataTransfer.items, (item) => item.webkitGetAsEntry())
      .filter((entry) => entry?.isDirectory)
      .map((entry) => entry?.name ?? ""),
  );

export function useFilePicker(options: PickerOptions) {
  const { accept, multiple = false, disabled, busy = false, onSelect, onReject } = options;
  const { noun = "文件", room = Infinity } = options;
  const closed = disabled || busy;
  const [over, setOver] = useState(false);
  const [problem, setProblem] = useState<string>();

  function take(files: readonly File[], folders?: ReadonlySet<string>) {
    if (closed || files.length === 0) return;
    const { accepted, rejected } = checkFiles(files, {
      ...options,
      folders,
      ...(!multiple &&
        room > 0 && {
          room: 1,
          full: noun === "图片" ? "一次只能选一张图片" : "一次只能选一个文件",
        }),
    });
    setProblem(explainRejected(rejected, files.length));
    if (accepted.length > 0) onSelect(accepted);
    if (rejected.length > 0) onReject?.(rejected);
  }

  return {
    /** 文件正拖在上方 */
    over: over && !closed,
    /** 上一次有文件没收下的原因，再选一次就换掉 */
    problem,
    clearProblem: () => setProblem(undefined),
    /** 写在整块外框上：接住拖进来和粘贴的 */
    zone: {
      onDragOver: (event: DragEvent) => {
        if (!hasFiles(event)) return;
        // 不收的时候也要拦下，不然松手后浏览器会离开这一页，直接打开那个文件
        event.preventDefault();
        event.dataTransfer.dropEffect = closed ? "none" : "copy";
        if (!closed) setOver(true);
      },
      onDragLeave: (event: DragEvent) => {
        // 只是移到了里面的子元素上，不算离开，不然会一闪一闪
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
        setOver(false);
      },
      onDrop: (event: DragEvent) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        setOver(false);
        take(Array.from(event.dataTransfer.files), foldersOf(event));
      },
      onPaste: (event: ClipboardEvent) => {
        const files = Array.from(event.clipboardData.files);
        if (files.length === 0) return;
        event.preventDefault();
        take(files);
      },
    },
    /** 传给 FileInput */
    input: { accept, multiple, disabled, busy, take },
  };
}

type FileInputProps = {
  input: ReturnType<typeof useFilePicker>["input"];
  /** 读屏念的名称。放在表单项里时念表单项的标签 */
  label: string;
  invalid: boolean;
  /** 错误文字的 id。放在表单项里时由表单项关联，不用传 */
  describedBy?: string;
};

/**
 * 真的 <input type="file">，透明地盖满最近的一个 relative：点哪里都能打开，键盘和读屏也用得到。
 * 焦点描边由外框写 has-focus-visible:
 */
export const FileInput = ({
  input: { accept, multiple, disabled, busy, take },
  label,
  invalid,
  describedBy,
}: FileInputProps) => (
  <Field.Control
    disabled={disabled}
    aria-label={label}
    aria-invalid={invalid || undefined}
    {...(describedBy && { "aria-describedby": describedBy })}
    aria-disabled={busy || undefined}
    onClick={(event) => busy && event.preventDefault()}
    onChange={(event) => {
      const box = event.currentTarget;
      const files = Array.from(box.files ?? []);
      // 清空才能再选同一个文件，例如删掉以后又选回来。files 已经另存了一份
      box.value = "";
      take(files);
    }}
    // title 是空的，浏览器就不会在悬停时弹出“未选择任何文件”
    render={<input type="file" accept={accept} multiple={multiple} title="" />}
    className={cx(
      "absolute inset-0 size-full opacity-0",
      disabled || busy ? "pointer-events-none" : "cursor-pointer file:cursor-pointer",
    )}
  />
);

/**
 * 一排文件里，按钮点完会跟着消失：删掉一个、放满以后“添加”没有了、上传完按钮换了一批。
 * 焦点放到原来位置的那一项上，那里没有了就往前一个，都没有就放到外框上，所以每个 li 和外框都要写 tabIndex={-1}。
 * 不直接放到下一个按钮上：回车多按一下，就会取消刚重试的、删掉后面的
 */
export function useItemFocus(box: RefObject<HTMLElement | null>) {
  const at = useRef(0);
  const items = () => Array.from(box.current?.querySelectorAll("li") ?? []);
  const keep = useFocusKeep(box, () => {
    const list = items();
    return list[Math.min(at.current, list.length - 1)] ?? box.current;
  });
  return {
    ...keep,
    onFocus: ({ target }: { target: EventTarget }) => {
      const item = (target as Element).closest("li");
      if (item) at.current = Math.max(0, items().indexOf(item));
      keep.onFocus();
    },
  };
}
